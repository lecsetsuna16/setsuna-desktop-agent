from pathlib import Path
import shutil
import subprocess
import tempfile
import unittest

ROOT = Path(__file__).resolve().parents[1]
POWERSHELL = shutil.which('pwsh') or shutil.which('powershell')


class ReleasePrivacyTests(unittest.TestCase):
    def test_pairing_and_user_documents_are_not_tracked(self):
        for name in (".setsuna-access/web.key", ".setsuna-access/qq.key",
                     ".setsuna-access/external.key", "user_files/note.md"):
            self.assertEqual(subprocess.run(["git", "check-ignore", "--no-index", "-q", name],
                                             cwd=ROOT).returncode, 0)

    def test_startup_does_not_dump_user_settings(self):
        for name in ("main.py", "resona_desktop_pet/config/config_manager.py"):
            self.assertNotIn("print_all_configs(", (ROOT / name).read_text(encoding="utf8"))

    def test_git_ignores_private_memory_and_allows_explicit_samples(self):
        private = ['last_session.json', 'history.jsonl', 'profile.md', 'notes.txt',
                   'nested/history.json', 'nested/public.sample.txt']
        for card in ("SOUL.local.txt", "new_prompt.txt", "character_prompt_live2d_v003.txt", "private.md"):
            result = subprocess.run(["git", "check-ignore", "--no-index", "-q", "packs/setsuna/prompts/" + card], cwd=ROOT)
            self.assertEqual(result.returncode, 0, card)
        for filename in private:
            with self.subTest(filename=filename):
                result = subprocess.run(['git', 'check-ignore', '--no-index', '-q',
                    'packs/privacy_fixture/memory/' + filename], cwd=ROOT)
                self.assertEqual(result.returncode, 0)
        result = subprocess.run(['git', 'check-ignore', '--no-index', '-q',
            'packs/privacy_fixture/memory/public.sample.txt'], cwd=ROOT)
        self.assertEqual(result.returncode, 1)

    @unittest.skipUnless(POWERSHELL and shutil.which('robocopy'), 'Requires Windows release tools')
    def test_actual_release_copy_and_leak_scan_use_memory_allowlist(self):
        with tempfile.TemporaryDirectory(prefix='setsuna-release-privacy-') as directory:
            root = Path(directory)
            for name in ('setsuna', 'Example_Pack'):
                pack = root / 'packs' / name
                memory = pack / 'memory'
                (memory / 'nested').mkdir(parents=True)
                (pack / 'pack.json').write_text('{}', encoding='utf-8')
                for filename in ('last_session.json', 'history.jsonl', 'profile.md',
                                 'MEMORY.txt', 'public.sample.txt', 'nested/private.json'):
                    (memory / filename).write_text('synthetic fixture', encoding='utf-8')
            (root / 'docs' / 'setsuna-voice-guide').mkdir(parents=True)
            (root / 'docs' / 'setsuna-voice-guide' / 'private.mp4').write_bytes(b'test')
            (root / 'docs' / 'private.zip').write_bytes(b'test')
            (root / 'docs' / 'MODULES.md').write_text('public')
            (root / 'setup_presets.py').write_text('fixture')
            script = root / 'verify.ps1'
            script.write_text(r'''
param([string] $BuildScript, [string] $Fixture)
$ErrorActionPreference = 'Stop'
$PSNativeCommandUseErrorActionPreference = $false
$tokens = $null
$errors = $null
$source = [IO.File]::ReadAllText($BuildScript)
$ast = [System.Management.Automation.Language.Parser]::ParseInput($source, [ref]$tokens, [ref]$errors)
if ($errors.Count) { throw 'Release script has parser errors' }
$root = $Fixture
$staging = Join-Path $Fixture 'stage'

# Execute only production copy helpers and their pack call sites, against fixtures.
# Never invoke the full release script or copy the user's real pack directories.
$functions = $ast.FindAll({param($n)
    $n -is [System.Management.Automation.Language.FunctionDefinitionAst] -and
    $n.Name -in @('Copy-Dir', 'Copy-PublicMemorySamples')
}, $true)
foreach ($definition in $functions) { . ([scriptblock]::Create($definition.Extent.Text)) }
$assignment = $ast.FindAll({param($n)
    $n -is [System.Management.Automation.Language.AssignmentStatementAst] -and
    $n.Left.Extent.Text -eq '$setsunaExcludeFiles'
}, $true)
foreach ($item in $assignment) { . ([scriptblock]::Create($item.Extent.Text)) }
$commands = $ast.FindAll({param($n)
    $n -is [System.Management.Automation.Language.CommandAst] -and
    $n.GetCommandName() -in @('Copy-Dir', 'Copy-PublicMemorySamples') -and
    ($n.Extent.Text.Contains('packs\setsuna') -or $n.Extent.Text.Contains('packs\Example_Pack'))
}, $true)
if ($commands.Count -ne 4) { throw 'Expected both pack copies and sample-copy calls' }
foreach ($command in $commands) { & ([scriptblock]::Create($command.Extent.Text)) }

foreach ($pack in @('setsuna', 'Example_Pack')) {
    $packPath = Join-Path $staging "packs\$pack"
    if (-not (Test-Path -LiteralPath (Join-Path $packPath 'pack.json'))) { throw 'Pack was not copied' }
    $files = @(Get-ChildItem -LiteralPath (Join-Path $packPath 'memory') -Recurse -File)
    if ($files.Count -ne 1 -or $files[0].Name -ne 'public.sample.txt') { throw 'Private memory reached staging' }
}

# The legacy archive needs its installer dependencies, but must not include local demos.
$docStart = $source.IndexOf('    $publicDocs = @(')
$docEnd = $source.IndexOf('    # Step 2/5', $docStart)
. ([scriptblock]::Create($source.Substring($docStart, $docEnd - $docStart)))
$roots = $ast.FindAll({param($n)
    ($n -is [System.Management.Automation.Language.AssignmentStatementAst] -and
     $n.Left.Extent.Text -eq '$rootFiles') -or
    ($n -is [System.Management.Automation.Language.ForEachStatementAst] -and
     $n.Extent.Text.StartsWith('foreach ($f in $rootFiles)'))
}, $true)
foreach ($item in $roots) { . ([scriptblock]::Create($item.Extent.Text)) }
if (!(Test-Path -LiteralPath (Join-Path $staging 'setup_presets.py'))) { throw 'Missing setup module' }
$copied = @(Get-ChildItem -LiteralPath (Join-Path $staging 'docs') -File -Recurse)
if ($copied.Count -ne 1 -or $copied[0].Name -ne 'MODULES.md') { throw 'Private documents copied' }
# Run the production safety scan, first clean and then with injected private data.
$start = $source.IndexOf('    $leakPatterns = @(')
$end = $source.IndexOf('    if ($leaks.Count -gt 0)', $start)
if ($start -lt 0 -or $end -lt $start) { throw 'Could not find release safety scan' }
$scan = [scriptblock]::Create($source.Substring($start, $end - $start))
. $scan
if ($leaks.Count -ne 0) { throw 'Public samples were rejected' }
[IO.File]::WriteAllText((Join-Path $staging 'packs\setsuna\memory\last_session.json'), '{}')
[IO.File]::WriteAllText((Join-Path $staging 'packs\Example_Pack\memory\profile.md'), 'synthetic')
. $scan
if (-not ($leaks -match 'last_session.json') -or -not ($leaks -match 'profile.md')) {
    throw 'Safety scan failed to reject injected private memory'
}
Write-Output 'COPY_AND_SAFETY_SCAN_PASS'
exit 0
''', encoding='utf-8')
            result = subprocess.run([POWERSHELL, '-NoProfile', '-NonInteractive', '-File', str(script),
                '-BuildScript', str(ROOT / 'build_release.ps1'), '-Fixture', str(root)],
                capture_output=True, text=True, timeout=60)
            self.assertEqual(result.returncode, 0, result.stdout + result.stderr)
            self.assertIn('COPY_AND_SAFETY_SCAN_PASS', result.stdout)
