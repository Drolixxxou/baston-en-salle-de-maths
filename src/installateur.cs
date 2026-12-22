// Installateur de Baston en salle de maths : le jeu est contenu dans l'exe.
using System;
using System.Diagnostics;
using System.IO;
using System.Reflection;
using System.Windows.Forms;

[assembly: AssemblyTitle("Installer Baston en salle de maths")]
[assembly: AssemblyProduct("Baston en salle de maths")]
[assembly: AssemblyVersion("1.0.0.0")]

static class Installateur
{
    const string Nom = "Baston en salle de maths";

    static void Extraire(string ressource, string vers)
    {
        using (Stream s = Assembly.GetExecutingAssembly().GetManifestResourceStream(ressource))
        using (FileStream f = File.Create(vers)) s.CopyTo(f);
    }

    static string Navigateur()
    {
        string pf = Environment.GetFolderPath(Environment.SpecialFolder.ProgramFiles);
        string pf86 = Environment.GetFolderPath(Environment.SpecialFolder.ProgramFilesX86);
        string local = Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData);
        string[] choix = {
            pf + @"\Google\Chrome\Application\chrome.exe",
            pf86 + @"\Google\Chrome\Application\chrome.exe",
            local + @"\Google\Chrome\Application\chrome.exe",
            pf86 + @"\Microsoft\Edge\Application\msedge.exe",
            pf + @"\Microsoft\Edge\Application\msedge.exe" };
        foreach (string c in choix) if (File.Exists(c)) return c;
        return null;
    }

    [STAThread]
    static int Main(string[] args)
    {
        bool silencieux = Array.IndexOf(args, "/silencieux") >= 0;
        try
        {
            string dossier = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.UserProfile), Nom);
            Directory.CreateDirectory(dossier);
            string jeu = Path.Combine(dossier, "jeu.html"), icone = Path.Combine(dossier, "baston.ico");
            Extraire("jeu.html", jeu);
            Extraire("baston.ico", icone);

            string nav = Navigateur();
            string cible = nav ?? jeu;
            string arguments = nav == null ? "" : "--start-maximized --app=\"" + new Uri(jeu).AbsoluteUri + "\"";
            string lien = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.DesktopDirectory), Nom + ".lnk");
            dynamic shell = Activator.CreateInstance(Type.GetTypeFromProgID("WScript.Shell"));
            dynamic l = shell.CreateShortcut(lien);
            l.TargetPath = cible;
            l.Arguments = arguments;
            l.IconLocation = icone;
            l.WorkingDirectory = dossier;
            l.Save();

            if (silencieux) return 0;
            if (MessageBox.Show("Le jeu est installé, avec un raccourci sur le bureau.\n\nJouer maintenant ?", Nom, MessageBoxButtons.YesNo, MessageBoxIcon.Information) == DialogResult.Yes)
                Process.Start(new ProcessStartInfo(cible, arguments) { UseShellExecute = true });
            return 0;
        }
        catch (Exception e)
        {
            if (!silencieux) MessageBox.Show("L'installation a échoué :\n" + e.Message, Nom, MessageBoxButtons.OK, MessageBoxIcon.Error);
            return 1;
        }
    }
}
