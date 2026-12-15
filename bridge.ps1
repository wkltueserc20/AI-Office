$ErrorActionPreference = 'Stop'
function Format-OfficeQuota($Name,$Window) {
  if ($null -eq $Window) { return "$Name --" }
  $left = 100.0 - $Window.used_percentage
  $n = [int][Math]::Floor($left / 10)
  $percent = if ($left -gt 0 -and $left -lt 1) { '<1' } else { [Math]::Floor($left) }
  $bar = ('#' * $n) + ('-' * (10 - $n))
  return "$Name [$bar] $percent%"
}
$o = @{}
try {
  $d = ([Console]::In.ReadToEnd() | ConvertFrom-Json).rate_limits
  foreach ($k in 'five_hour','seven_day') {
    $v = $d.$k.used_percentage
    if ($null -eq $v -or $v -is [bool] -or $v -is [string]) { continue }
    $v = [double]$v
    if ($v -lt 0 -or $v -gt 100 -or [double]::IsNaN($v)) { continue }
    $t = [long]$d.$k.resets_at
    if ($t -gt 0 -and $t -le [DateTimeOffset]::UtcNow.ToUnixTimeSeconds()) { continue }
    $o[$k] = @{used_percentage=$v;resets_at=$t}
  }
} catch { $o = @{} }
if (!$o.Count) {
  [Console]::WriteLine('Claude | AI Office | Waiting for quota')
  exit 0
}
$line = 'Claude | ' + (Format-OfficeQuota '5h' $o.five_hour) + ' | ' + (Format-OfficeQuota '7d' $o.seven_day) + ' left'
try {
  $tmp = Join-Path $PSScriptRoot "quota-$PID.tmp"
  $o | ConvertTo-Json -Compress | Set-Content -LiteralPath $tmp -Encoding UTF8
  Move-Item -LiteralPath $tmp -Destination (Join-Path $PSScriptRoot 'claude.json') -Force
} catch { $line += ' | save failed' }
[Console]::WriteLine($line)
