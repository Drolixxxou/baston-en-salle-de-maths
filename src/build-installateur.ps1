# Construit Installer-Baston.exe avec le compilateur C# fourni par Windows (lancer build-jeu.ps1 avant)
$root = Split-Path $PSScriptRoot -Parent
$csc = "$env:WINDIR\Microsoft.NET\Framework64\v4.0.30319\csc.exe"
& $csc /nologo /target:winexe /codepage:65001 "/out:$root\Installer-Baston.exe" "/win32icon:$root\baston.ico" "/resource:$root\jeu.html,jeu.html" "/resource:$root\baston.ico,baston.ico" /r:System.Windows.Forms.dll /r:Microsoft.CSharp.dll /r:System.Core.dll "$PSScriptRoot\installateur.cs"
"Installer-Baston.exe $([Math]::Round((Get-Item "$root\Installer-Baston.exe").Length/1MB,1)) Mo"
