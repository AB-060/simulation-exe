# SIMULATION.exe — Document explicatif

## Présentation
Jeu d'enquête point-and-click en 3 scènes où le joueur explore des lieux du
quotidien (bureau, rue, appartement) pour repérer des anomalies trahissant
une réalité simulée et défaillante.

## Nombre d'incohérences : 6

### 1. Détecteur de fumée (Scène : Bureau)
- Emplacement : plafond, à droite du couloir
- Intention : premier indice visuel assez repérable pour amorcer l'enquête

### 2. Ombre inversée des lampes (Scène : Bureau)
- Emplacement : lampes suspendues au centre du couloir
- Intention : incohérence physique discrète, demande d'observer la direction de la lumière

### 3. Bol figé dans le temps (Scène : Bureau)
- Emplacement : étagère basse, à gauche
- Intention : incohérence narrative suggérant un gel local du temps dans la simulation

### 4. Immeuble fantôme (Scène : Rue)
- Emplacement : au centre de la skyline, immeuble blanc
- Intention : incohérence géographique/administrative, nécessite une recherche mentale

### 5. Logo instable (Scène : Rue)
- Emplacement : façade de la tour Allianz, à droite
- Intention : glitch visuel suggérant une texture générée dynamiquement et imparfaite

### 6. Lampe et tiroir figés (Scène : Appartement)
- Emplacement : table de chevet
- Intention : objets qui ne réagissent jamais aux interactions, renforçant l'idée d'un décor de simulation non interactif

## Easter egg
Un clic répété (5 fois) sur le titre de la scène déclenche un message
"ERREUR_SIMULATION" façon terminal, confirmant explicitement au joueur
la nature de l'univers qu'il vient d'explorer.

## Fonctionnalités de jeu
- Chronomètre affichant le temps écoulé depuis le début de la partie
- Bouton "INDICE" donnant une zone approximative (gauche/droite, haut/bas) sans révéler l'anomalie elle-même
- Barre de progression visuelle indiquant l'avancement global
- Sauvegarde automatique de la progression (localStorage)
- Bouton "Recommencer" sur l'écran de fin
- Design pixel art rétro (police Press Start 2P, bordures pixelisées, palette néon)

## Accessibilité et robustesse
- Attributs ARIA sur les éléments interactifs principaux
- Fallback visuel en cas d'échec de chargement d'une image
- Système de meilleur score encourageant à rejouer (rejouabilité)
- Feedback sonore synthétisé (sans fichier audio externe, donc aucune dépendance de poids)
