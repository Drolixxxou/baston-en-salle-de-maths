# Fabrique baston.ico (tete de Nail) a partir de sa planche
$s = Split-Path $PSScriptRoot -Parent
Add-Type -AssemblyName System.Drawing
$src = New-Object Drawing.Bitmap "$s\assets\sheet2_nail.jpg"
$h = New-Object Drawing.Bitmap 90, 90
for ($y = 0; $y -lt 90; $y++) { for ($x = 0; $x -lt 90; $x++) {
  $p = $src.GetPixel(143 + $x, 6 + $y); $m = [Math]::Max($p.R, $p.B)
  if ($p.G - $m -gt 60) { $h.SetPixel($x, $y, [Drawing.Color]::Transparent) }
  else { $h.SetPixel($x, $y, [Drawing.Color]::FromArgb(255, $p.R, [Math]::Min($p.G, $m), $p.B)) } } }
$src.Dispose()
$o = New-Object Drawing.Bitmap 256, 256
$g = [Drawing.Graphics]::FromImage($o)
$g.Clear([Drawing.Color]::FromArgb(255, 232, 51, 42))
$pts = [Drawing.Point[]]@((New-Object Drawing.Point 0, 256), (New-Object Drawing.Point 256, 256), (New-Object Drawing.Point 256, 60))
$g.FillPolygon((New-Object Drawing.SolidBrush ([Drawing.Color]::FromArgb(255, 255, 194, 31))), $pts)
$g.InterpolationMode = 'NearestNeighbor'; $g.PixelOffsetMode = 'Half'
$g.DrawImage($h, 8, 14, 242, 242); $g.Dispose()
$o.Save("$s\assets\icone.png")
$b = [IO.File]::ReadAllBytes("$s\assets\icone.png")
$w = New-Object IO.BinaryWriter ([IO.File]::Create("$s\baston.ico"))
foreach ($v in 0, 1, 1) { $w.Write([uint16]$v) }
foreach ($v in 0, 0, 0, 0) { $w.Write([byte]$v) }
$w.Write([uint16]1); $w.Write([uint16]32); $w.Write([uint32]$b.Length); $w.Write([uint32]22); $w.Write($b); $w.Close()
"baston.ico ok"
