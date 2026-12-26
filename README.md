# Baston en salle de maths

Un jeu de combat 2D en pixel art dans une salle de maths saccagée, à jouer en ligne avec un ami, contre l'ordi ou à deux sur le même clavier.

![Menu du jeu](captures/menu.jpg)

**[Jouer dans le navigateur](https://drolixxxou.github.io/baston-en-salle-de-maths/)**, sur PC ou sur téléphone.

## Installer (Windows)

1. Télécharge **[Installer-Baston.exe](https://github.com/Drolixxxou/baston-en-salle-de-maths/raw/main/Installer-Baston.exe)**.
2. Double-clique dessus. Le jeu s'installe et un raccourci apparaît sur le bureau.
3. Si Windows affiche « Windows a protégé votre ordinateur », c'est parce que l'installateur n'est pas signé : clique sur **Informations complémentaires**, puis **Exécuter quand même**.

Le jeu s'ouvre avec Chrome ou Edge et marche sans internet (sauf le jeu en ligne). F11 pour le plein écran.

**Sans installer :** télécharge `jeu.html` et ouvre-le dans Chrome ou Edge.

**Désinstaller :** supprime le raccourci et le dossier `Baston en salle de maths` de ton dossier utilisateur.

## Les combattants

![Choix des combattants](captures/persos.jpg)

| Perso | Coup spécial | Ulti |
|---|---|---|
| Naïl | Uppercut viral | Le petit concombre |
| Aglaé | Étoile filante | Appelle Léo |
| Lucie | Exponentielle | Appelle Axel |
| Léo | Piqué solaire | Appelle Aglaé |
| Axel | Charge tonnerre | Appelle Lucie |
| Melih | Glissade cacao | Appelle Olivia et son gâteau |
| Lison | Coup tournant | Lance Lucas |
| Rosalie | Plongeon | Balle de match |

## Les touches

Clavier AZERTY. Tout se change dans **Paramètres**.

| Action | Joueur 1 | Joueur 2 |
|---|---|---|
| Se déplacer | Q / D | ← / → |
| Sauter, s'accroupir | Z / S | ↑ / ↓ |
| Poing | F | Pavé − |
| Gros poing | R | Pavé 9 |
| Pied | T | Pavé 6 |
| Projectile | G | Pavé + |
| Coup spécial | Y | Pavé 5 |
| Ulti | H | Pavé × |
| Garde / parade | Espace | Pavé Entrée |

Pas de pavé numérique ? Les paramètres proposent d'autres touches pour le joueur 2.

## Jouer en ligne

Dans le jeu, choisis **Jeu en ligne** puis **Nouvelle partie**. Un code s'affiche : ton ami l'entre dans **Rejoindre une partie**, sur son téléphone ou son PC.

## Les règles

- Le premier à deux manches gagne.
- La garde absorbe 3 coups, le quatrième la brise.
- L'ulti se charge en 20 coups réussis et se garde d'une manche à l'autre.
- Saute ou accroupis-toi pour éviter les coups et les projectiles.

![Un combat](captures/combat.jpg)

![L'ulti de Naïl](captures/ulti.jpg)

## Les modes

En ligne, contre l'ordi, arcade et entraînement, dans quatre décors. La version installée sur PC ajoute deux joueurs sur le même clavier.

## Modifier le jeu

- `src/jeu.template.html` : le code du jeu
- `src/sons.js` : les sons, fabriqués par le code au chargement
- `src/ligne.js` : le jeu en ligne
- `index.html` : la page du site, avec le plein écran et le téléchargement
- `assets/jeu/` : les poses de chaque perso, les décors et les objets
- `assets/voix/` : les voix et le son « uss » joué à chaque coup
- `src/build-jeu.ps1` : reconstruit `jeu.html`
- `src/build-installateur.ps1` : reconstruit `Installer-Baston.exe`

Écrit en JavaScript et Canvas. Le jeu en ligne utilise [PeerJS](https://peerjs.com) (licence MIT).
