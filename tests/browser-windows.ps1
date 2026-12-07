# Run from the project root using the installed Microsoft Edge.
$ErrorActionPreference = 'Stop'
$Edge = Join-Path ${env:ProgramFiles(x86)} 'Microsoft/Edge/Application/msedge.exe'
$Build = (Resolve-Path 'dist/Study-Grove.html').Path
$Run = Join-Path $PWD ('test-results/browser-' + [guid]::NewGuid().ToString('N'))
$Profile = Join-Path $env:TEMP ('grove-edge-' + [guid]::NewGuid().ToString('N'))
[void](New-Item -ItemType Directory $Run -Force)
[void](New-Item -ItemType Directory 'docs/testing' -Force)
$Fixture = Join-Path $Run 'acceptance.html'
$Html = [IO.File]::ReadAllText($Build)
$Scenario = [IO.File]::ReadAllText((Resolve-Path 'tests/browser-scenario.js'))
[IO.File]::WriteAllText($Fixture,$Html.Replace('</body>',('<script type="module">' + $Scenario + '</script></body>')))
$FixtureUrl = ([Uri]$Fixture).AbsoluteUri
$BuildUrl = ([Uri]$Build).AbsoluteUri
function Invoke-Edge([string]$Url,[string[]]$Flags) {
    $Result = & $Edge '--headless=new' '--disable-gpu' '--no-first-run' "--user-data-dir=$Profile" '--virtual-time-budget=65000' @Flags $Url 2>&1 | ForEach-Object {$_.ToString()}
    if ($null -ne $LASTEXITCODE -and $LASTEXITCODE -ne 0) { throw "Edge exited with $LASTEXITCODE." }
    $Result -join [Environment]::NewLine
}
$Dom = Invoke-Edge $FixtureUrl @('--dump-dom')
if ($Dom -notmatch '<output id="browser-result">PASS</output>') {
    $Finding = [regex]::Match($Dom,'<output id="browser-result">([^<]*)').Groups[1].Value
    throw "Browser acceptance failed. $Finding"
}
Write-Output 'PASS browser interactions including Code Vault, admissions, companions, secret rooms, and Collection.'
[IO.File]::WriteAllText($Fixture,$Html)
$Focus = Invoke-Edge ($FixtureUrl + '#/focus') @('--dump-dom')
$Planner = Invoke-Edge ($FixtureUrl + '#/planner') @('--dump-dom')
if ($Focus -notmatch '>Pause</button>' -or $Planner -notmatch '>Acceptance task</button>') {
    throw 'Task or running timer missing after browser restart.'
}
$Collection = Invoke-Edge ($FixtureUrl + '#/collection') @('--dump-dom')
if ($Collection -notmatch 'Gilded bookmark') { throw 'Room collectible missing after browser restart.' }
Write-Output 'PASS task, timer, and collectible persistence across browser restarts.'
[void](Invoke-Edge ($FixtureUrl+'#/secret/rare-books') @('--window-size=1280,900',"--screenshot=$PWD/docs/testing/secret-rare-books.png"))
[void](Invoke-Edge ($FixtureUrl+'#/masters') @('--window-size=1280,900',"--screenshot=$PWD/docs/testing/admissions.png"))
$Profile = Join-Path $env:TEMP ('grove-visual-' + [guid]::NewGuid().ToString('N'))

foreach($Size in @('1920,1080','1440,900','1280,720','768,1024','390,844')) {
    $Width = $Size.Split(',')[0]
    $Target = Join-Path $PWD ("docs/testing/dashboard-$Width.png")
    $ViewUrl = $BuildUrl
    if ($Width -eq '390') {
        # Edge enforces a minimum outer window width. The iframe sets the actual layout viewport.
        $Wrapper = Join-Path $Run 'mobile.html'
        [IO.File]::WriteAllText($Wrapper,('<!doctype html><html><meta charset="utf-8"><title>Study Grove mobile check</title><body style="margin:0;background:#151c18"><iframe title="Study Grove" src="' + $BuildUrl + '" style="display:block;border:0;width:390px;height:844px"></iframe></body></html>'))
        $ViewUrl = ([Uri]$Wrapper).AbsoluteUri
    }
    [void](Invoke-Edge $ViewUrl @("--window-size=$Size","--screenshot=$Target"))
    if((Get-Item $Target).Length -lt 25000){throw "Dashboard did not render at $Size."}
}
[void](Invoke-Edge ($BuildUrl+'#/tour') @('--window-size=1280,900',"--screenshot=$PWD/docs/testing/library-walk.png"))
Write-Output 'Captured dashboard at five viewport sizes and the library walk.'
