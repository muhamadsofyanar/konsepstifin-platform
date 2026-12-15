[CmdletBinding()]
param(
    [Parameter(Mandatory = $true)]
    [string] $Repo,
    [string] $Branch = 'artikel/edisi-riset-stifin',
    [switch] $Push
)
$ErrorActionPreference = 'Stop'

function Invoke-Checked {
    param([string] $Program, [string[]] $Arguments)
    & $Program @Arguments
    if ($LASTEXITCODE -ne 0) {
        throw "$Program gagal (kode $LASTEXITCODE). Periksa keluaran di atas."
    }
}

$patchPath = Join-Path $PSScriptRoot 'artikel-stifin.patch'
if (-not (Test-Path -LiteralPath $patchPath -PathType Leaf)) { throw 'Berkas artikel-stifin.patch harus ada di sebelah skrip.' }
Push-Location -LiteralPath $Repo
try {
    $repoRoot = & git rev-parse --show-toplevel
    if ($LASTEXITCODE -ne 0) { throw 'Pilih folder hasil git clone di komputer Anda.' }
    Set-Location -LiteralPath $repoRoot
    if (-not (Test-Path -LiteralPath 'src/app/edukasi/articles.ts')) { throw 'Folder ini tidak memuat aplikasi Konsep STIFIn.' }
    Invoke-Checked 'git' @('diff','--cached','--quiet')
    Invoke-Checked 'git' @('check-ref-format','--branch',$Branch)
    Invoke-Checked 'git' @('apply','--index','--check',$patchPath)
    if ($Push) { Invoke-Checked 'git' @('remote','get-url','origin') }
    Invoke-Checked 'git' @('switch','-c',$Branch)
    Invoke-Checked 'git' @('apply','--index',$patchPath)
    Invoke-Checked 'npm.cmd' @('ci','--no-audit','--no-fund')
    Invoke-Checked 'npm.cmd' @('run','typecheck')
    Invoke-Checked 'npm.cmd' @('test','--','src/lib/article-seeds.test.ts','src/lib/article-store.test.ts','src/app/admin/artikel/article-assistant-panel.test.tsx')
    Invoke-Checked 'npm.cmd' @('run','build')
    Invoke-Checked 'git' @('diff','--cached','--stat')
    Invoke-Checked 'git' @('commit','-m','Perbarui artikel edukasi dan pustaka riset STIFIn')
    if ($Push) {
        Invoke-Checked 'git' @('push','-u','origin',$Branch)
    } else {
        Write-Host "Commit lokal siap. Untuk mengirim: git push -u origin $Branch"
    }
} finally {
    Pop-Location
}
