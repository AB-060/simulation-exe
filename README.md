# SIMULATION.exe

Jeu d'enquête web réalisé pour le défi **« Bug dans la matrice »** (CESI Saint-Nazaire) — Nuit de l'Info 2026.

> Jeudi 3 décembre 2026, 18 h 47. Le cabinet ORBIS reçoit trois signalements : un bureau, une rue, un appartement.
> Les témoins disent tous la même chose : « quelque chose ne colle pas ». À vous d'inspecter.

**Jouer :** https://simulation-exe.vercel.app/

⚠️ Le document [EXPLICATIONS.md](EXPLICATIONS.md) / `EXPLICATIONS.pdf` contient **toutes les solutions** : il est destiné au jury, après la partie. Il est disponible dans ce dépôt mais n'est pas publié sur le site (voir `.vercelignore`).

## Principe

- Trois lieux à inspecter. Chaque objet peut être examiné ; certains se lisent, d'autres s'utilisent.
- Pour consigner une anomalie, il faut **la signaler et l'expliquer** en choisissant la bonne hypothèse. Les signalements injustifiés sont comptés comme fausses alertes. Si vous en enchaînez trop, vos signalements sont verrouillés quelques secondes.
- Les lieux se débloquent au fil de l'enquête, et on peut toujours revenir à un lieu précédent.
- Une courte procédure s'affiche au premier lancement ; elle reste accessible depuis les réglages.
- Le rapport final ne s'ouvre qu'avec un dossier suffisant. Il faut alors relier ses preuves pour répondre à trois questions.

## Fonctionnalités

- Carnet d'enquête : preuves confirmées, documents consultés, état de la mission.
- Indices progressifs (3 niveaux par anomalie) qui orientent sans donner la réponse.
- Scanner qui révèle brièvement **tous** les objets examinables, les objets normaux comme les anomalies.
- Sauvegarde locale automatique (temps, preuves, indices, réglages). La réinitialisation demande une confirmation et conserve le meilleur bilan.
- Bilan final : anomalies trouvées et manquées, temps, indices, fausses alertes, verdict, meilleur bilan.
- Option pour couper le son et réduire les animations (activée par défaut si le système demande moins d'animations).
- Entièrement jouable au clavier : `Tab` pour parcourir les objets, `Entrée` pour examiner, `S` pour scanner, `H` pour un indice, `N` pour le carnet, `1` `2` `3` pour changer de lieu, `Échap` pour fermer.
- Interface responsive. Sur mobile, la scène défile horizontalement et le panneau d'inspection s'ouvre en bas de l'écran.

## Lancer en local

Le projet est 100 % statique : pas de build, pas de backend, pas de compte.

```bash
python -m http.server 8000
# puis ouvrir http://localhost:8000
```

## Structure

| Fichier | Rôle |
|---|---|
| `index.html` | Structure : accueil, jeu, carnet, rapport, réglages, révélation, bilan |
| `css/style.css` | Interface (HUD, panneaux, calques d'anomalies, responsive, animations réduites) |
| `js/scenes.js` | Données : scènes, objets, anomalies, indices, documents, rapport (**contient les solutions**) |
| `js/game.js` | Moteur : navigation, inspection, signalement, sauvegarde, indices, rapport, bilan, son |
| `img/*.webp` | Photos des scènes optimisées (WebP). Les `*.jpg` d'origine servent de secours. |
| `screenshots/` | Captures de contrôle générées par les tests (contiennent des solutions ; non versionnées, voir `.gitignore`) |
| `tests/` | Tests Playwright : `python tests/e2e.py <dossier_captures> edge\|firefox` et `python tests/extra.py edge\|firefox`, avec le serveur local lancé sur le port 8765 (exclus du déploiement) |

Les éléments ajoutés aux photos sont des calques HTML, CSS et SVG positionnés en pourcentage sur une scène de ratio fixe (3:2) : ils restent alignés sur tous les écrans.

## Crédits et licences

- Polices : [Inter](https://fonts.google.com/specimen/Inter), [IBM Plex Mono](https://fonts.google.com/specimen/IBM+Plex+Mono) et [Press Start 2P](https://fonts.google.com/specimen/Press+Start+2P), sous SIL Open Font License 1.1, servies par Google Fonts.
- Sons : synthétisés en direct avec la Web Audio API. Aucun fichier audio.
- Calques d'anomalies, icônes et favicon : créés pour le projet.
- Photographies `bureau`, `rue` et `appartement` : présentes dans le dépôt d'origine, **sans métadonnées d'auteur ni de source** (seuls des profils couleur sRGB/Adobe RGB subsistent). Leur provenance n'a pas pu être confirmée. Voir la section « Ressources » d'EXPLICATIONS.md pour les options de remplacement. L'enseigne de marque visible sur la photo de la rue est masquée par une enseigne fictive (« ORBIS »).
