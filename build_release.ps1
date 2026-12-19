# Default to separate, allowlisted archives. -Legacy retains the pre-module builder.
param([switch]$Legacy, [switch]$CoreOnly)
if (!$Legacy) {
    $python = Join-Path $PSScriptRoot 'venv\Scripts\python.exe'
    if (!(Test-Path -LiteralPath $python)) { $python = 'python' }
    $buildArgs = @((Join-Path $PSScriptRoot 'tools\build_modules.py'))
    if ($CoreOnly) { $buildArgs += '--core-only' }
    & $python @buildArgs
    exit $LASTEXITCODE
}
# Usage: right-click -> Run with PowerShell
#        or: powershell -ExecutionPolicy Bypass -File build_release.ps1

$ErrorActionPreference = 'Continue'

$root    = Split-Path -Parent $MyInvocation.MyCommand.Path
if (-not $root) { $root = $PWD.Path }
$stamp   = Get-Date -Format "yyyyMMdd_HHmm"
$staging = Join-Path $env:TEMP "Resona_Staging_$stamp"
$zipOut  = Join-Path $root "Setsuna_Desktop_Pet_$stamp.zip"

function Wait-Key { Read-Host "`nPress Enter to close" }

Write-Host ""
Write-Host "================================================" -ForegroundColor Cyan
Write-Host "  Setsuna Desktop Pet - Release Builder"         -ForegroundColor Cyan
Write-Host "  Root  : $root"                                -ForegroundColor Gray
Write-Host "  Output: $zipOut"                              -ForegroundColor Gray
Write-Host "================================================" -ForegroundColor Cyan
Write-Host ""

# robocopy helper - $StagingRoot passed explicitly to avoid scope issues
function Copy-Dir {
    param(
        [string]   $Src,
        [string]   $DstRel,
        [string]   $StagingRoot,
        [string[]] $ExcludeDirs  = @(),
        [string[]] $ExcludeFiles = @()
    )
    $dst = Join-Path $StagingRoot $DstRel
    New-Item -ItemType Directory -Path (Split-Path $dst -Parent) -Force | Out-Null
    $rc = @($Src, $dst, "/E", "/NFL", "/NDL", "/NJH", "/NJS", "/NC", "/NS", "/NP")
    $allXD = @("__pycache__") + $ExcludeDirs
    $allXF = @("*.pyc", "*.pyo") + $ExcludeFiles
    foreach ($d in $allXD) { $rc += "/XD"; $rc += $d }
    foreach ($f in $allXF) { $rc += "/XF"; $rc += $f }
    robocopy @rc | Out-Null
    Write-Host "  [+] $DstRel" -ForegroundColor Green
}

function Copy-PublicMemorySamples {
    param([string] $PackRoot, [string] $PackDestination)
    $memorySource = Join-Path $PackRoot "memory"
    if (-not (Test-Path -LiteralPath $memorySource)) { return }
    # Match the Git allowlist: direct *.sample.txt files only, never private history.
    $samples = @(Get-ChildItem -LiteralPath $memorySource -File -Filter "*.sample.txt")
    if ($samples.Count -eq 0) { return }
    $memoryDestination = Join-Path $PackDestination "memory"
    New-Item -ItemType Directory -Path $memoryDestination -Force | Out-Null
    foreach ($sample in $samples) {
        Copy-Item -LiteralPath $sample.FullName -Destination (Join-Path $memoryDestination $sample.Name)
    }
}

try {
    # --------------------------------------------------
    # Step 1/5 - Source code directories
    # --------------------------------------------------
    Write-Host "[Step 1/5] Copying source directories..." -ForegroundColor Cyan

    if (Test-Path $staging) { Remove-Item $staging -Recurse -Force }
    New-Item -ItemType Directory -Path $staging | Out-Null

    Copy-Dir "$root\resona_desktop_pet" "resona_desktop_pet" $staging
    Copy-Dir "$root\mcpserver"          "mcpserver"          $staging -ExcludeFiles @("auto_keywords.json", "MCP_*.txt")
    Copy-Dir "$root\skills"             "skills"             $staging
    Copy-Dir "$root\tools"              "tools"              $staging
    # Only the public documentation ships. Never walk local videos or test exports.
    $publicDocs = @(
        "ARCHITECTURE.md", "ARCHITECTURE_EN.md", "BACKEND.md", "BACKEND_EN.md",
        "CUSTOM_PACK_GUIDE_FOR_BEGINNERS.md", "CUSTOM_PACK_GUIDE_FOR_BEGINNERS_EN.md",
        "FEATURES.md", "FEATURES_EN.md", "GUIDE_INSTALL.md", "GUIDE_QUICKSTART.md",
        "GUIDE_VOICE_MODEL.md", "LEGAL.md", "LEGAL_EN.md", "MEMORY_OPTIMIZATION.md",
        "MODULES.md", "RESOURCE_PACKS.md", "RESOURCE_PACKS_EN.md", "RVC.md", "SERVICES.md",
        "TOOLS_GUIDE.md", "TOOLS_GUIDE_EN.md", "TRIGGER_EDITOR_GUIDE.md", "TRIGGER_EDITOR_GUIDE_EN.md",
        "TUTORIAL_SHARE.txt", "UI_COMPONENTS.md", "UI_COMPONENTS_EN.md", "control-panel-preview.png"
    )
    $docsTarget = Join-Path $staging 'docs'
    New-Item -ItemType Directory -Path $docsTarget -Force | Out-Null
    foreach ($doc in $publicDocs) {
        $file = Get-Item -LiteralPath (Join-Path "$root\docs" $doc) -ErrorAction SilentlyContinue
        if ($file -and !$file.PSIsContainer -and !($file.Attributes -band [IO.FileAttributes]::ReparsePoint)) {
            Copy-Item -LiteralPath $file.FullName -Destination $docsTarget
        }
    }

    # --------------------------------------------------
    # Step 2/5 - Resource packs
    #   setsuna: exclude models/ (distributed separately),
    #            memory files (personal data), state.json,
    #            private prompts, auto_keywords cache
    #   Resona_Default: downloaded by setup.ps1, not bundled
    # --------------------------------------------------
    Write-Host "[Step 2/5] Copying resource packs..." -ForegroundColor Cyan

    $setsunaExcludeFiles = @(
        "MEMORY.txt", "USER.txt", "state.json",
        "auto_keywords.json", "new_prompt.txt", "character_prompt.txt", "character_prompt_live2d_*.txt", "*.local.txt"
    )
    Copy-Dir "$root\packs\setsuna" "packs\setsuna" $staging `
        -ExcludeDirs $( @("models", "memory", "prompts", "live2d", "mmd", "event_audio") ) `
        -ExcludeFiles $setsunaExcludeFiles
    $rulesPath = Join-Path $root 'packs\setsuna\logic\triggers.json'
    $events = Join-Path $root 'packs\setsuna\assets\audio\event_audio'
    if ((Test-Path -LiteralPath $rulesPath) -and (Test-Path -LiteralPath $events)) {
        $rules = Get-Content -LiteralPath $rulesPath -Encoding UTF8 -Raw | ConvertFrom-Json
        $clips = @($rules.actions.voice_file)
        $eventOut = Join-Path $staging 'packs\setsuna\assets\audio\event_audio'
        New-Item -ItemType Directory -Path $eventOut -Force | Out-Null
        Get-ChildItem -LiteralPath $events -File -Filter '*.wav' | Where-Object { $clips -contains $_.Name } |
            Copy-Item -Destination $eventOut
    }
    $publicCard = Join-Path $root 'packs\setsuna\prompts\SOUL.txt'
    if (Test-Path -LiteralPath $publicCard) {
        $promptFolder = Join-Path $staging 'packs\setsuna\prompts'
        New-Item -ItemType Directory -Path $promptFolder -Force | Out-Null
        Copy-Item -LiteralPath $publicCard -Destination $promptFolder
    }
    Copy-PublicMemorySamples "$root\packs\setsuna" (Join-Path $staging "packs\setsuna")

    # Safety net A: remove date-format memory logs (robocopy /XF has no regex support)
    $memDir = Join-Path $staging "packs\setsuna\memory"
    if (Test-Path $memDir) {
        $removed = Get-ChildItem $memDir -File |
            Where-Object { $_.Name -match '^\d{4}-\d{2}-\d{2}\.txt$' } |
            ForEach-Object { Remove-Item $_.FullName -Force; $_.Name }
        if ($removed) {
            Write-Host "  [!] Removed memory logs: $($removed -join ', ')" -ForegroundColor Yellow
        }
    }

    # Safety net B: ensure models/ was not copied
    $stagingModels = Join-Path $staging "packs\setsuna\models"
    if (Test-Path $stagingModels) {
        Remove-Item $stagingModels -Recurse -Force
        Write-Host "  [!] Removed stray models directory" -ForegroundColor Yellow
    }

    # Write zeroed state.json
    # Use .NET writer to write BOM-free UTF-8 (PowerShell 5 Set-Content always adds BOM)
    [System.IO.File]::WriteAllText(
        (Join-Path $staging "packs\setsuna\state.json"),
        '{"total_clicks": 0}',
        [System.Text.UTF8Encoding]::new($false)
    )

    Copy-Dir "$root\packs\Example_Pack" "packs\Example_Pack" $staging -ExcludeDirs @("memory")
    Copy-PublicMemorySamples "$root\packs\Example_Pack" (Join-Path $staging "packs\Example_Pack")

    # --------------------------------------------------
    # Step 3/5 - Root files
    # --------------------------------------------------
    Write-Host "[Step 3/5] Copying root files..." -ForegroundColor Cyan

    $rootFiles = @(
        "main.py", "run.bat", "setup.ps1", "setup_demo.ps1",
        "start_qq_bridge.bat", "tools_launcher.bat", "qq_bridge.py",
        "requirements.txt", "install.cmd", "modules_setup.py", "setup_presets.py", "v110_update.py", "python_env.py", "python_env.cmd", "bootstrap_python.ps1", "config.example.cfg",
        "README.md", "README_EN.md", "LICENSE", ".gitignore",
        "if_you_really_dont_know_what_is_python.ps1"
    )
    foreach ($f in $rootFiles) {
        $src = Join-Path $root $f
        if (Test-Path $src) {
            Copy-Item $src (Join-Path $staging $f) -Force
            Write-Host "  [+] $f" -ForegroundColor Green
        } else {
            Write-Host "  [-] Not found (skipped): $f" -ForegroundColor DarkGray
        }
    }

    # --------------------------------------------------
    Copy-Dir "$root\requirements" "requirements" $staging
    # Step 4/5 - Personal data scan (abort if found)
    # --------------------------------------------------
    Write-Host "[Step 4/5] Scanning for personal data..." -ForegroundColor Cyan

    $leakPatterns = @(
        @{ P = '^last_session\.json$';       D = "recent conversation" },
        @{ P = '^\d{4}-\d{2}-\d{2}\.txt$'; D = "memory log" },
        @{ P = '^MEMORY\.txt$';             D = "long-term memory" },
        @{ P = '^USER\.txt$';               D = "user profile" },
        @{ P = '^config\.cfg$';             D = "config (API keys)" },
        @{ P = '^auto_keywords\.json$';     D = "auto keywords cache" },
        @{ P = '\.ckpt$';                   D = "GPT voice model" },
        @{ P = '\.pth$';                    D = "SoVITS voice model" }
    )

    $leaks = @()
    Get-ChildItem $staging -Recurse -File | ForEach-Object {
        $rel = $_.FullName.Replace($staging, '').TrimStart('\')
        if ($rel -match '^packs[\\/][^\\/]+[\\/]memory[\\/]' -and
            $rel -notmatch '^packs[\\/][^\\/]+[\\/]memory[\\/][^\\/]+\.sample\.txt$') {
            $leaks += "  [private pack memory]  $rel"
        }
        foreach ($p in $leakPatterns) {
            if ($_.Name -match $p.P) {
                $leaks += "  [$($p.D)]  $rel"
            }
        }
    }

    if ($leaks.Count -gt 0) {
        Write-Host "  ABORT - sensitive files detected:" -ForegroundColor Red
        $leaks | ForEach-Object { Write-Host $_ -ForegroundColor Red }
        if (Test-Path $staging) { Remove-Item $staging -Recurse -Force }
        Wait-Key
        exit 1
    }
    Write-Host "  OK - no sensitive files found" -ForegroundColor Green

    # --------------------------------------------------
    # Step 5/5 - Compress
    # --------------------------------------------------
    Write-Host "[Step 5/5] Compressing..." -ForegroundColor Cyan

    Compress-Archive -Path "$staging\*" -DestinationPath $zipOut -CompressionLevel Optimal
    if (Test-Path $staging) { Remove-Item $staging -Recurse -Force }

    $sizeMB = [math]::Round((Get-Item $zipOut).Length / 1MB, 1)

    Write-Host ""
    Write-Host "================================================" -ForegroundColor Green
    Write-Host "  Done! $zipOut ($sizeMB MB)"                    -ForegroundColor Green
    Write-Host "================================================" -ForegroundColor Green
    Write-Host ""
    Write-Host "Distribute separately:" -ForegroundColor Yellow
    Write-Host "  - Voice models : setsuna_e8_s712.pth + setsuna-e15.ckpt" -ForegroundColor Yellow
    Write-Host "  - GPT-SoVITS   : ~7.7 GB (see README for download link)"  -ForegroundColor Yellow
    Write-Host "  - STT / Resona_Default : auto-downloaded by setup.ps1"   -ForegroundColor Yellow

} catch {
    Write-Host ""
    Write-Host "================================================" -ForegroundColor Red
    Write-Host "  Build FAILED"                                   -ForegroundColor Red
    Write-Host "  Error : $_"                                     -ForegroundColor Red
    Write-Host "  Line  : $($_.InvocationInfo.ScriptLineNumber)"  -ForegroundColor Red
    Write-Host "================================================" -ForegroundColor Red
    if (Test-Path $staging) { Remove-Item $staging -Recurse -Force }
} finally {
    Wait-Key
}
