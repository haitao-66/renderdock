# Deterministic Doubao feeder: pick the window whose tree CONTAINS a composer-shaped
# doc_editor element, click it, paste the task sheet, press Enter.
# ASCII-only (PS 5.1 GBK safety).
param(
  [string]$File,
  [string]$Text,
  [int]$WaitSeconds = 3
)
$ErrorActionPreference = "Stop"
Add-Type -AssemblyName UIAutomationClient
Add-Type -AssemblyName UIAutomationTypes
Add-Type -AssemblyName System.Windows.Forms
Add-Type -TypeDefinition @"
using System;
using System.Runtime.InteropServices;
public static class W2 {
  [DllImport("user32.dll")] public static extern uint GetWindowThreadProcessId(IntPtr hWnd, out uint pid);
  [DllImport("user32.dll")] public static extern bool EnumWindows(EnumProc cb, IntPtr lParam);
  [DllImport("user32.dll")] public static extern bool IsWindowVisible(IntPtr hWnd);
  [DllImport("user32.dll")] public static extern bool GetWindowRect(IntPtr hWnd, out R r);
  [DllImport("user32.dll")] public static extern bool SetForegroundWindow(IntPtr hWnd);
  [DllImport("user32.dll")] public static extern bool ShowWindow(IntPtr hWnd, int nCmdShow);
  [DllImport("user32.dll")] public static extern void mouse_event(uint dwFlags, uint dx, uint dy, uint data, IntPtr extra);
  public delegate bool EnumProc(IntPtr hWnd, IntPtr lParam);
  public struct R { public int L, T, Rt, B; }
}
"@
if ($File) { $text = Get-Content -Path $File -Raw -Encoding UTF8 } elseif ($Text) { $text = $Text } else { throw "need -File or -Text" }
$text = $text.Trim()
Write-Host ("content length: {0} chars" -f $text.Length)

$pidSet = @{}
Get-Process -Name Doubao -ErrorAction SilentlyContinue | ForEach-Object { $pidSet[[int]$_.Id] = $true }
if ($pidSet.Count -eq 0) { throw "Doubao not running" }
$hws = New-Object System.Collections.ArrayList
$cb = {
  param($h, $l)
  $p = [uint32]0
  [W2]::GetWindowThreadProcessId($h, [ref]$p) | Out-Null
  if ($pidSet.ContainsKey([int]$p)) { [void]$hws.Add([int64]$h) }
  return $true
}
[W2]::EnumWindows($cb, [IntPtr]::Zero) | Out-Null

$targetWin = $null
$targetEl = $null
foreach ($h in $hws) {
  if (-not [W2]::IsWindowVisible([IntPtr]$h)) { continue }
  $r = New-Object W2+R
  [W2]::GetWindowRect([IntPtr]$h, [ref]$r) | Out-Null
  if ((($r.Rt - $r.L) * ($r.B - $r.T)) -lt 100000) { continue }
  $root = [System.Windows.Automation.AutomationElement]::FromHandle([IntPtr]$h)
  $all = $null
  try { $all = $root.FindAll([System.Windows.Automation.TreeScope]::Descendants, [System.Windows.Automation.Condition]::TrueCondition) } catch { continue }
  foreach ($el in $all) {
    $nm = $el.Current.Name
    $ct = $el.Current.ControlType.ProgrammaticName -replace 'ControlType\.', ''
    if (-not (($nm -and $nm.Contains("doc_editor")) -or $ct -eq "Edit")) { continue }
    try {
      $br = $el.Current.BoundingRectangle
      $w = [int]$br.Width; $hh = [int]$br.Height
      if ($w -lt 300 -or $hh -le 0 -or $hh -gt 400) { continue }
      $targetWin = [IntPtr]$h
      $targetEl = $el
      break
    } catch { continue }
  }
  if ($targetWin) { break }
}
if (-not $targetWin) { throw "no composer-shaped doc_editor found in any Doubao window" }
Write-Host ("target window hwnd={0}" -f $targetWin.ToInt64())

[W2]::ShowWindow($targetWin, 9) | Out-Null
[W2]::SetForegroundWindow($targetWin) | Out-Null
Start-Sleep -Milliseconds 800
$root = [System.Windows.Automation.AutomationElement]::FromHandle($targetWin)
$all = $root.FindAll([System.Windows.Automation.TreeScope]::Descendants, [System.Windows.Automation.Condition]::TrueCondition)
$found = $null
foreach ($el in $all) {
  $nm = $el.Current.Name
  $ct = $el.Current.ControlType.ProgrammaticName -replace 'ControlType\.', ''
  if (-not (($nm -and $nm.Contains("doc_editor")) -or $ct -eq "Edit")) { continue }
  try {
    $br = $el.Current.BoundingRectangle
    $w = [int]$br.Width; $hh = [int]$br.Height
    if ($w -lt 300 -or $hh -le 0 -or $hh -gt 400) { continue }
    $found = $el
    break
  } catch { continue }
}
if (-not $found) { throw "composer disappeared after focus" }
$br = $found.Current.BoundingRectangle
$clickX = [int]($br.X + $br.Width / 2)
$clickY = [int]($br.Y + $br.Height / 2)
Write-Host ("composer rect {0},{1} {2}x{3} -> clicking {4},{5}" -f [int]$br.X, [int]$br.Y, [int]$br.Width, [int]$br.Height, $clickX, $clickY)
[System.Windows.Forms.Cursor]::Position = New-Object System.Drawing.Point($clickX, $clickY)
[W2]::mouse_event(2, 0, 0, 0, [IntPtr]::Zero)
[W2]::mouse_event(4, 0, 0, 0, [IntPtr]::Zero)
Start-Sleep -Milliseconds 600
Set-Clipboard -Value $text
Start-Sleep -Milliseconds 200
[System.Windows.Forms.SendKeys]::SendWait("^a")
Start-Sleep -Milliseconds 150
[System.Windows.Forms.SendKeys]::SendWait("^v")
Start-Sleep -Milliseconds 1000
Write-Host ("pasted; sending Enter in {0}s" -f $WaitSeconds)
Start-Sleep -Seconds $WaitSeconds
[System.Windows.Forms.SendKeys]::SendWait("{ENTER}")
Write-Host "Enter sent"
