# Construit jeu.html (un seul fichier, fonctionne sans internet)
$root = Split-Path $PSScriptRoot -Parent
$a = "$root\assets"
$map = [ordered]@{ arene='arene.webp'; cour='stage_cour.jpg'; toit='stage_toit.jpg' }
foreach ($c in 'nail','aglae','lucie','leo','axel') { $map["p_$c"]="portrait_$c.webp"; $map["a_$c"]="sheet_$c.jpg"; $map["b_$c"]="sheet2_$c.jpg" }
$t = [IO.File]::ReadAllText("$PSScriptRoot\jeu.template.html", [Text.Encoding]::UTF8)
$t = $t.Replace('/*__SONS__*/', [IO.File]::ReadAllText("$PSScriptRoot\sons.js", [Text.Encoding]::UTF8))
# voix : assets\voix\<perso>_<a|h|k|c>.(m4a|mp3|wav|ogg...)  a=coups  h=douleur (dernier cri = K.O.)  k=K.O.  c=ulti ; uss = son joue a chaque coup
$v = Get-ChildItem "$a\voix" -File -ErrorAction SilentlyContinue |
  Where-Object { $_.Name -match '^(uss|(nail|aglae|lucie|leo|axel)_[ahkc])\.(m4a|mp3|wav|ogg|opus|aac|webm|mp4|flac)$' } |
  ForEach-Object { "$($_.BaseName):'data:audio/x;base64,$([Convert]::ToBase64String([IO.File]::ReadAllBytes($_.FullName)))'" }
$t = $t.Replace('/*__VOIX__*/', (@($v) -join ','))
foreach ($k in $map.Keys) {
  $f = "$a\$($map[$k])"
  if (Test-Path $f) {
    $mime = if ($f.EndsWith('.webp')) { 'image/webp' } else { 'image/jpeg' }
    $t = $t.Replace("'__$($k)__'", "'data:$mime;base64,$([Convert]::ToBase64String([IO.File]::ReadAllBytes($f)))'")
  } else { "absent : $($map[$k])" }
}
[IO.File]::WriteAllText("$root\jeu.html", $t, (New-Object Text.UTF8Encoding($false)))
"jeu.html $([Math]::Round((Get-Item "$root\jeu.html").Length/1MB,1)) Mo"
