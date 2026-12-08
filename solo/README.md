# Solo

Appli web pour apprendre un instrument : piano, guitare, violon, saxo, chant, plus un parcours de solfège.
Aucune compilation : du HTML, du CSS et du JavaScript, servis tels quels (GitHub Pages).

En ligne : https://dreamtaz-era.github.io/bo/solo/

## Lancer en local

```sh
cd solo
python3 -m http.server 8000
# puis ouvrir http://localhost:8000
```

Le micro demande une page en `https` ou en `localhost`.

## Organisation

```
index.html          les écrans (accueil, jeu, quiz, fenêtres)
css/solo.css        tous les styles, thème « la scène »
js/                 scripts chargés dans cet ordre, ils partagent la même portée globale
  core.js           stockage, réglages, noms des notes, écriture des morceaux
  data/songs.js     morceaux (mélodie, main gauche, mesure)
  data/pieces.js    partitions complètes (format compact)
  data/courses.js   cours de chaque instrument, fiches de théorie, quiz
  data/exercises.js exercices de technique (onglet Exercices)
  icons.js          icônes SVG
  state.js          instruments et état de l'appli
  song.js           construction des étapes à jouer, doigtés, positions
  screens.js        navigation, accueil, parcours, préparation de la séance
  game.js           le jeu : consignes, bonne note, erreur, résultats, rythme, boucle
  draw.js           partition, notes qui tombent, notes qui défilent, clavier et manche
  audio.js          synthés, piano réaliste, lecture, accompagnement
  mic.js            micro (YIN, Basic Pitch) et clavier USB (MIDI)
  poly.js           écoute du piano à deux mains : harmoniques et partition
  voice.js          chant : courbe de la voix
  import.js         import de partitions : MIDI et MusicXML
  quiz.js           quiz de théorie et de solfège
  tools.js          accordeur, métronome, réglages, plein écran, mode paysage
  progress.js       XP, série, étoiles, notes faibles, révisions, badges, pas à pas
  day.js            séance du jour
  shop.js           diamants et boutique
  events.js         clics et démarrage (en dernier)
piano/              échantillons du piano Salamander (CC-BY 3.0)
fonts/              Unbounded, Lexend, Noto Music (OFL)
CREDITS.txt         sources et licences
```

Un nouveau fichier JS s'ajoute dans `index.html`, avant `events.js`.

## Écrire un morceau

Les notes sont des numéros MIDI (60 = Do central). Un morceau s'écrit en texte :

```
C4:2 D#4:.5 Bb3:1 C3+E3+G3:4 R:1
```

`note:durée` en temps, accord avec `+`, silence avec `R`. `s` = main droite, `lh` = main gauche.

## Données enregistrées (localStorage)

| clé | contenu |
| --- | --- |
| `solo-set` | réglages |
| `solo-pref` | instrument, niveau, affichage, tempo |
| `solo-imp` | partitions importées |
| `solo-prog` | XP, série de jours |
| `solo-best` | meilleurs scores |
| `solo-stats`, `solo-badges` | statistiques et badges |
| `solo-weak`, `solo-seen` | notes difficiles, révisions |
| `solo-plan`, `solo-day` | apprentissage pas à pas, séance du jour |
| `solo-gem` | diamants dépensés, achats |
| `solo-last` | dernier morceau joué |

« Effacer ma progression » efface tout sauf les réglages et les partitions importées.

## Style du code

Formatage avec Prettier (`.prettierrc.json`) :

```sh
npx prettier --write "js/**/*.js" css/solo.css index.html
```
