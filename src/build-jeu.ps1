# Construit jeu.html (un seul fichier, fonctionne sans internet, sauf le jeu en ligne)
$root = Split-Path $PSScriptRoot -Parent
$a = "$root\assets"
$utf8 = [Text.Encoding]::UTF8
$map = [ordered]@{ arene='jeu\arene.webp'; cour='jeu\stage_cour.webp'; toit='jeu\stage_toit.webp'; gym='jeu\gymnase.webp'; objets='jeu\objets.webp'; objets2='jeu\objets2.webp' }
foreach ($c in 'nail','aglae','lucie','leo','axel') { $map["p_$c"]="portrait_$c.webp" }
foreach ($c in 'melie','lison','rosalie') { $map["p_$c"]="jeu\portrait_$c.webp" }
foreach ($c in 'nail','aglae','lucie','leo','axel','melie','olivia','lison','lucas','rosalie') { $map["s_$c"]="jeu\$c.webp" }
$t = [IO.File]::ReadAllText("$PSScriptRoot\jeu.template.html", $utf8)
$t = $t.Replace('/*__SONS__*/', [IO.File]::ReadAllText("$PSScriptRoot\sons.js", $utf8))
$t = $t.Replace('/*__LIGNE__*/', [IO.File]::ReadAllText("$PSScriptRoot\ligne.js", $utf8))
$t = $t.Replace('/*__PEER__*/', [IO.File]::ReadAllText("$PSScriptRoot\peerjs.min.js", $utf8))
$t = $t.Replace('/*__POSES__*/{}', [IO.File]::ReadAllText("$a\jeu\poses.json", $utf8))
# voix : assets\voix\<perso>_<a|h|k|c|w>.(m4a|mp3|wav|ogg...)  a=coups  h=douleur (dernier cri = K.O.)  c=ulti  w=victoire ; uss = son joue a chaque coup
$v = Get-ChildItem "$a\voix" -File -ErrorAction SilentlyContinue |
  Where-Object { $_.Name -match '^(uss|(nail|aglae|lucie|leo|axel|melie|olivia|lison|lucas|rosalie)_[ahkcw])\.(m4a|mp3|wav|ogg|opus|aac|webm|mp4|flac)$' } |
  ForEach-Object { "$($_.BaseName):'data:audio/x;base64,$([Convert]::ToBase64String([IO.File]::ReadAllBytes($_.FullName)))'" }
$t = $t.Replace('/*__VOIX__*/', (@($v) -join ','))
foreach ($k in $map.Keys) {
  $f = "$a\$($map[$k])"
  if (Test-Path $f) { $t = $t.Replace("'__$($k)__'", "'data:image/webp;base64,$([Convert]::ToBase64String([IO.File]::ReadAllBytes($f)))'") }
  else { "absent : $($map[$k])" }
}
[IO.File]::WriteAllText("$root\jeu.html", $t, (New-Object Text.UTF8Encoding($false)))
"jeu.html $([Math]::Round((Get-Item "$root\jeu.html").Length/1MB,1)) Mo"
