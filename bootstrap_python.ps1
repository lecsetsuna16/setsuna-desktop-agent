# Windows PowerShell 5.1. Invoked only by install.cmd when no usable Python exists.
$ErrorActionPreference = 'Stop'
$arch = if ($env:PROCESSOR_ARCHITEW6432) { $env:PROCESSOR_ARCHITEW6432 } else { $env:PROCESSOR_ARCHITECTURE }
$target = Join-Path $PSScriptRoot '.setsuna-python'
$archive = 'cpython-3.12.16+20261215-x86_64-pc-windows-msvc-install_only_stripped.tar.gz'
$url = 'https://github.com/astral-sh/python-build-standalone/releases/download/20261215/' + [Uri]::EscapeDataString($archive)
$sha = '51ce1061f62891598a63d3adefd55d4e6381ac82f2d2dbc7fe352511789831da'
$stage = Join-Path $PSScriptRoot ('.python-stage-' + [Guid]::NewGuid().ToString('N'))
$local = Join-Path $PSScriptRoot "downloads\$archive"
$tar = Join-Path $env:SystemRoot 'System32\tar.exe'
$curl = Join-Path $env:SystemRoot 'System32\curl.exe'
$created = $false
try {
    if ($arch -ne 'AMD64') { throw '自动下载仅支持 Windows x64。' }
    if (Test-Path -LiteralPath $target) { throw '已有 .setsuna-python 无法使用。请保留原文件，换一个新文件夹解压基础包。' }
    if (!(Test-Path -LiteralPath $tar)) { throw '找不到 Windows tar.exe，请更新 Windows 或手动安装 Python 3.12 x64。' }
    [void][IO.Directory]::CreateDirectory($stage)
    $created = $true
    $file = Join-Path $stage 'python.tar.gz'
    if (Test-Path -LiteralPath $local -PathType Leaf) {
        Write-Host '[雪菜] 正在校验 downloads 中的 Python 压缩包。'
        [IO.File]::Copy($local, $file)
    } else {
        Write-Host '[雪菜] 未找到可用的 Python，正在下载独立版 3.12.16（21.4 MiB）。只安装到桌宠目录。'
        & $curl -q --fail --location --proto '=https' --proto-redir '=https' --retry 2 --connect-timeout 20 --max-time 300 --output $file $url
        if ($LASTEXITCODE -ne 0) { throw '下载失败，请检查网络后重试。也可手动下载到 downloads 目录。' }
    }
    $stream = [IO.File]::OpenRead($file)
    $hasher = [Security.Cryptography.SHA256]::Create()
    try { $actual = [BitConverter]::ToString($hasher.ComputeHash($stream)).Replace('-', '') }
    finally { $stream.Dispose(); $hasher.Dispose() }
    if ($actual -ne $sha) {
        throw 'Python 压缩包 SHA-256 不匹配，已停止。请检查 downloads 中的文件并重新下载。'
    }
    & $tar -xzf $file -C $stage
    if ($LASTEXITCODE -ne 0) { throw '解压失败，请检查可用空间和目录权限。' }
    $folder = Join-Path $stage 'python'
    $exe = Join-Path $folder 'python.exe'
    & $exe -I -B -c "import sys, pip, ssl, ctypes, sysconfig; sys.exit(0 if sys.version_info[:3]==(3,12,16) and sysconfig.get_platform()=='win-amd64' else 1)"
    if ($LASTEXITCODE -ne 0 -or !(Test-Path -LiteralPath (Join-Path $folder 'pythonw.exe'))) {
        throw '新环境未通过启动检查，请确认 Microsoft Visual C++ x64 运行库已安装。'
    }
    # Atomic on the same volume. A concurrent installer cannot be overwritten.
    [IO.Directory]::Move($folder, $target)
    Write-Host '[雪菜] 独立 Python 已就绪，后续可直接复用 .setsuna-python。'
} catch {
    Write-Host "[雪菜] $($_.Exception.Message)" -ForegroundColor Red
    Write-Host "$url"
    exit 1
} finally {
    if ($created -and [IO.Directory]::Exists($stage)) {
        try { [IO.Directory]::Delete($stage, $true) }
        catch { Write-Warning "请在退出安装器后清理临时目录 $stage" }
    }
}
