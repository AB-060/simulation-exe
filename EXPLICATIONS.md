# SIMULATION.exe — Document explicatif (jury)

> Document destiné au jury **après** l'évaluation. Il révèle toutes les solutions.

## 1. Présentation

**SIMULATION.exe** est un jeu d'enquête web en trois lieux : un bureau, une rue et un appartement. Le joueur incarne un inspecteur ou une inspectrice du cabinet ORBIS, chargé·e d'examiner trois signalements reçus le jeudi 3 décembre 2026 à 18 h 47.

Au fil de l'enquête, les incohérences s'accumulent : le temps recule, des événements se rejouent, des documents viennent de demain. Le joueur comprend peu à peu qu'il vit dans une simulation… et qu'il **est** le processus d'inspection, relancé chaque soir à 18 h 47 puis effacé.

**Boucle de jeu**

1. **Observer.** Les anomalies sont de vrais calques visuels et animés posés sur les photos. Les descriptions textuelles restent factuelles et ne donnent jamais l'interprétation.
2. **Examiner.** Chaque objet s'inspecte : il y a 31 points d'intérêt : 11 sont liés aux 10 anomalies (l'immeuble dupliqué compte deux copies) et 20 sont des objets parfaitement normaux. Certains se lisent (documents), d'autres s'utilisent (lampe).
3. **Signaler et justifier.** Pour consigner une anomalie, le joueur choisit l'explication exacte parmi trois hypothèses. Signaler un objet normal, ou choisir une mauvaise explication, compte comme une **fausse alerte**. Trois fausses alertes d'affilée déclenchent une courte pause de 5 secondes, accompagnée d'une invitation à utiliser les indices. Le clic au hasard est donc pénalisé, sans frustrer le joueur, et l'enquête doit se raisonner.
4. **Conclure.** Le rapport final exige au moins 7 anomalies, dont la preuve du téléphone, puis trois réponses qui relient les preuves entre elles.

## 2. Nombre d'incohérences implémentées : **10**

| # | Anomalie | Lieu | Type |
|---|---|---|---|
| 1 | L'horloge qui rembobine | Bureau | Temporelle |
| 2 | Le reflet sans corps | Bureau | Visuelle |
| 3 | La caméra qui vous répond | Bureau | Comportementale |
| 4 | La note venue de demain | Bureau | Narrative (document du futur) |
| 5 | L'immeuble copié-collé | Rue | Visuelle |
| 6 | Le vol en boucle | Rue | Temporelle (événement répété) |
| 7 | La météo contradictoire | Rue | Narrative (informations contradictoires) |
| 8 | La lumière sans source | Appartement | Visuelle / physique |
| 9 | Le message de vous-même | Appartement | Narrative (objet qui change après une nouvelle visite) |
| 10 | Le jour en double | Appartement | Temporelle |

Les quatre familles demandées (visuelle, temporelle, comportementale, narrative) sont représentées, et chaque lieu en contient au moins deux.

## 3. Détail des incohérences

### 1. L'horloge qui rembobine — Bureau
- **Emplacement :** horloge murale sur le mur sombre, à gauche du couloir.
- **Ce qui est implémenté :** horloge en SVG. La trotteuse fait un tour en 60 s et l'aiguille des minutes un tour en une heure, toutes deux dans le sens **antihoraire**.
- **Découverte :** fixer l'horloge quelques secondes. Hypothèse attendue : « Ses aiguilles tournent dans le sens inverse ».
- **Intention narrative :** premier indice. Le signalement du bureau parle du temps, et ici le temps est rembobiné, pas écoulé. Elle annonce la boucle.
- **Critères :** anomalie discrète (une horloge ordinaire au premier coup d'œil) mais vérifiable par l'observation (*pertinence*), intégrée au décor (*intégration*).

### 2. Le reflet sans corps — Bureau
- **Emplacement :** porte gauche du réfrigérateur en verre noir, à droite.
- **Ce qui est implémenté :** silhouette humaine semi-transparente, floutée et en mode de fusion *screen*, qui n'apparaît que dans le reflet. La pièce, elle, est vide.
- **Découverte :** comparer le reflet avec ce qui est réellement présent dans la pièce.
- **Intention narrative :** quelqu'un se tient là où vous êtes. Le reflet est calculé depuis votre position : c'est une première trace de votre propre présence dans la simulation.
- **Critères :** anomalie visuelle subtile, cohérente avec la question « qui observe ? » du rapport.

### 3. La caméra qui vous répond — Bureau
- **Emplacement :** caméra de surveillance en haut du mur, au-dessus de la cuisine.
- **Ce qui est implémenté :** le petit voyant rouge (calque CSS) s'allume **à chaque clic ou tap du joueur**, où qu'il soit dans la scène, y compris au clavier.
- **Découverte :** remarquer le clignotement en examinant d'autres objets. Le signalement n'est possible qu'après au moins trois interactions dans la pièce.
- **Intention narrative :** ce n'est pas la pièce qui est surveillée, c'est le joueur. Anomalie *comportementale* : elle réagit à l'action du joueur, pas au décor.
- **Critères :** originalité (l'anomalie dépend du comportement du joueur), jouabilité (elle demande de l'attention).

### 4. La note venue de demain — Bureau
- **Emplacement :** note de service punaisée au-dessus de l'étagère.
- **Ce qui est implémenté :** document lisible, daté du **vendredi 4 décembre 2026, 08:30**, qui évoque « la panne générale d'hier soir à 18 h 47 » et annonce **−2 °C, neige**.
- **Découverte :** lire la note (sa lecture est obligatoire avant le signalement) et comparer sa date avec la date affichée dans le HUD (03.12.2026).
- **Intention narrative :** quelqu'un a déjà vécu demain. La note fournit aussi la donnée météo qui contredit l'anomalie 7.
- **Critères :** document du futur et lien entre deux lieux, qui pousse à recouper les informations.

### 5. L'immeuble copié-collé — Rue
- **Emplacement :** petit immeuble blanc à droite, au pied des tours, et **son double exact** à gauche, au milieu des toits de brique.
- **Ce qui est implémenté :** le bâtiment de droite (zone de 70 × 116 px de la photo) est réellement recadré depuis l'image et recollé à gauche, au pixel près.
- **Découverte :** comparer les immeubles blancs de la vue. Les deux copies sont des points d'intérêt valides.
- **Intention narrative :** une ville réelle ne se répète jamais. Ici, la texture a été dupliquée par un moteur paresseux.
- **Critères :** anomalie purement visuelle et vérifiable, qui demande une comparaison attentive (*jouabilité*).

### 6. Le vol en boucle — Rue
- **Emplacement :** le ciel, au-dessus des tours.
- **Ce qui est implémenté :** un vol de cinq oiseaux en SVG traverse le ciel toutes les 15 s, sur la même trajectoire. Le **troisième oiseau fait un petit « saut »** au même endroit à chaque passage.
- **Découverte :** observer le ciel assez longtemps pour voir **au moins deux passages**, ce que le jeu vérifie avant d'accepter le signalement.
- **Intention narrative :** « événement qui se répète ». La riveraine qui disait avoir « déjà vu ce coucher de soleil » avait raison.
- **Critères :** anomalie temporelle qui récompense la patience et l'observation, pas le clic.

### 7. La météo contradictoire — Rue
- **Emplacement :** enseigne LED au sommet de la tour centrale. Elle remplace l'enseigne de marque d'origine par une enseigne fictive « ORBIS ».
- **Ce qui est implémenté :** l'affichage défile en boucle : ORBIS · **31 °C** · 18:47 · JEU 03.12. Le coucher de soleil visible dans la scène, à 18 h 47 un 3 décembre, fait partie de la même désynchronisation climatique et l'explication confirmée le mentionne.
- **Découverte :** lire l'enseigne et la confronter aux arbres roux de la scène (automne) **et** à la note de service du bureau (−2 °C, neige).
- **Intention narrative :** deux paramètres de la simulation ne sont pas synchronisés. Le joueur doit recouper deux documents, situés dans deux lieux différents.
- **Critères :** informations contradictoires entre deux documents, intégrées de façon crédible au décor urbain.

### 8. La lumière sans source — Appartement
- **Emplacement :** lampe de chevet.
- **Ce qui est implémenté :** l'objet propose l'action « Actionner l'interrupteur ». L'ampoule devient alors noire (calque), mais **le halo chaud reste sur le mur**.
- **Découverte :** éteindre la lampe, puis regarder le mur et non l'ampoule. Le signalement n'est accepté qu'après avoir utilisé l'interrupteur.
- **Intention narrative :** l'éclairage est « cuit » dans le décor et ne dépend pas de sa source. Cette anomalie remplace l'ancienne « lampe et tiroir qui ne réagissent pas », qui n'était pas observable.
- **Critères :** interaction réelle, anomalie logique (cause et effet rompus).

### 9. Le message de vous-même — Appartement
- **Emplacement :** téléphone posé sur la table de chevet.
- **Ce qui est implémenté :** à la première visite, l'écran est noir. **Après avoir quitté l'appartement puis y être revenu**, l'écran s'allume (calque lumineux) et affiche une notification envoyée par *votre propre numéro*, datée de **demain, 07:12** : « Itération 47. Tu as déjà trouvé tout ça. Tu as tout oublié. Cette fois, note-le. »
- **Découverte :** revenir dans l'appartement. Les indices progressifs y conduisent : « Certaines choses ne changent que lorsqu'on ne les regarde pas » puis « Quittez l'appartement, puis revenez ».
- **Intention narrative :** c'est la pièce maîtresse. Elle donne le numéro d'itération demandé dans le rapport et révèle que les messages viennent du joueur lui-même. À la fin de la partie, le joueur peut écrire un message à sa prochaine itération : il apparaîtra sur ce téléphone lors de la partie suivante, qui passera à l'itération 48.
- **Critères :** objet qui change après une nouvelle visite, ce qui renforce l'originalité et la rejouabilité.

### 10. Le jour en double — Appartement
- **Emplacement :** calendrier mural au-dessus du lit.
- **Ce qui est implémenté :** calendrier de décembre 2026, lisible en grand dans le panneau d'inspection. La case **3** y apparaît **deux fois de suite** (jeudi et vendredi), entourée deux fois au feutre rouge, avec la mention « encore ».
- **Découverte :** lire la première semaine jour par jour.
- **Intention narrative :** le mois est imprimé autour d'une journée qui se répète.
- **Critères :** anomalie discrète (un calendrier banal), identifiable par une lecture attentive.

## 4. Mécaniques d'investigation

- **31 points d'intérêt** (11 liés aux 10 anomalies, 20 objets normaux décrits de façon tout aussi détaillée). Chacun est un vrai `<button>`, accessible au clavier.
- **Procédure d'accueil :** au premier lancement, une fiche en quatre étapes (observer, examiner, signaler et expliquer, conclure) explique la mission sans rien révéler. Elle reste accessible depuis les réglages.
- **Signalement raisonné :** 3 hypothèses par anomalie, dans un ordre mélangé. Les fausses alertes sont comptées. Après 3 erreurs consécutives, une pause de 5 s invite à utiliser les indices.
- **Conditions d'observation :** caméra (3 interactions), oiseaux (2 passages), lampe (interrupteur utilisé), documents (lus), téléphone (revisite puis lecture).
- **Indices progressifs :** 3 niveaux par anomalie (thème, puis zone, puis quoi observer). Ils ne révèlent jamais l'hypothèse exacte et sont comptés dans le bilan.
- **Progression :** la rue se débloque après 2 anomalies au bureau, l'appartement après 2 anomalies dans la rue. Les lieux déjà ouverts restent accessibles : aucun blocage définitif.
- **Rapport final :** au moins 7 anomalies, dont le téléphone. Trois questions :
  1. Quelle preuve démontre que le temps n'est pas fiable ? (horloge, oiseaux, calendrier ou note)
  2. Quel est le numéro de l'itération ? (47, puis 48 lors de la partie suivante, etc.)
  3. Qui a laissé les messages ? (vous-même, dans une itération précédente)

  Une mauvaise réponse est comptée et expliquée, et le joueur peut réessayer.
- **Révélation finale :** texte en terminal, sans effet spectaculaire, qui reprend une à une les preuves effectivement trouvées, cite le message légué par l'itération précédente s'il existe, et se termine sur « 18:48 » : pour la première fois, la minute avance.
- **Bilan :** anomalies trouvées et manquées, temps, indices, fausses alertes, verdict et meilleur bilan, puis possibilité de rejouer.
- **Sauvegarde locale** (`localStorage`, avec gestion d'erreur) : preuves, temps, indices, observations, scène, réglages. La réinitialisation passe par une boîte de confirmation et conserve les réglages et le meilleur bilan.
- **Easter egg :** cinq clics sur le titre de la scène affichent `ERREUR_SIMULATION_0x2F`.

## 5. Cohérence narrative et chronologie

Toutes les anomalies racontent la même boucle :

| Heure | Événement | Preuves qui s'y rattachent |
|---|---|---|
| Jeudi 3 décembre, 18 h 47 | ORBIS relance l'inspecteur·rice. La minute ne passe jamais. | horloge (rembobine), enseigne (18:47), soleil couchant en plein hiver |
| La soirée, en boucle | Les mêmes événements se rejouent. | oiseaux, calendrier (« 3 » en double, « encore ») |
| Toute la soirée | ORBIS observe son processus d'inspection. | caméra, reflet |
| Le décor est simplifié | La simulation économise ses ressources. | immeuble copié, lumière peinte, météo désynchronisée |
| Vendredi 4 décembre, 07 h 12 | Effacement de la mémoire. Dernière seconde : l'inspecteur·rice s'envoie un message. | téléphone (envoyé « demain, 07:12 ») |
| Vendredi 4 décembre, 08 h 30 | Le monde de demain existe déjà. | note de service (« panne d'hier soir à 18 h 47 ») |

La révélation finale relie ces éléments, puis affiche 18:48 : la boucle est rompue. Le message que le joueur écrit au bilan devient le texte du téléphone à l'itération suivante, et la révélation suivante le cite.

## 6. Lien avec les critères officiels

| Critère | Réponse apportée |
|---|---|
| **Pertinence des incohérences (30 %)** | 10 anomalies, toutes réellement visibles ou lisibles dans la scène. Les quatre familles sont couvertes, chacune avec une seule explication correcte et justifiable. |
| **Qualité d'intégration (30 %)** | Calques dessinés à l'échelle de la photo (horloge, note, enseigne, calendrier, reflet), scène de ratio fixe pour un alignement exact sur tous les écrans, HUD, transitions entre les lieux, interface responsive et accessible. |
| **Originalité (20 %)** | Le joueur découvre qu'il est lui-même le processus d'inspection. Caméra qui réagit au joueur, téléphone qui change après une revisite, message transmis à l'itération suivante. |
| **Jouabilité de l'enquête (20 %)** | Signalement raisonné, fausses alertes pénalisées, preuves à recouper entre les lieux (note et enseigne), indices progressifs, carnet, rapport à trois questions, aucun blocage. |

## 7. Technique

- HTML, CSS et JavaScript sans framework ni étape de build. Aucun backend, aucune API, aucun compte. Hébergement statique sur Vercel.
- Images converties en WebP (≈ 208 Ko au total contre ≈ 430 Ko en JPEG), avec repli automatique sur le JPEG.
- Sons générés par la Web Audio API, désactivables.
- Option « Réduire les animations », activée par défaut si le système le demande. Les animations qui servent à l'enquête (horloge, oiseaux) restent actives.
- Intégration visuelle : les calques reprennent l'éclairage de chaque photo. L'horloge et la note sont assombries pour le mur sombre du bureau, avec une ombre portée vers le bas (spots au plafond). Le calendrier projette son ombre vers la gauche (lampe à droite). La silhouette du reflet s'estompe vers le bas comme un vrai reflet. L'écran du téléphone éclaire en lumière rasante. L'enseigne est posée sur la façade, à la place de l'enseigne d'origine.

## 8. Ressources

- Polices : Inter, IBM Plex Mono et Press Start 2P, sous SIL Open Font License 1.1 (Google Fonts).
- Calques, icônes SVG et favicon : créés pour le projet.
- Sons : synthèse Web Audio, aucun fichier.
- Photographies des trois scènes : reprises du dépôt d'origine. L'enseigne de marque visible sur la photo de la rue est masquée par une enseigne fictive.
  - **Vérification effectuée :** les fichiers ne contiennent aucune métadonnée d'auteur, de source ou de licence (EXIF absent ; seuls des profils couleur « sRGB IEC61966-2.1 » et « Adobe RGB (1998) » sont présents). Une comparaison automatique avec plusieurs photographies Unsplash candidates n'a donné aucune correspondance.
  - **Statut : provenance non confirmée.** Aucune source ni licence n'est indiquée ici, faute de preuve.
  - **Options conformes :** (1) retrouver l'origine dans l'historique de l'équipe et la créditer ; (2) remplacer chaque photo par une image sous licence Unsplash (unsplash.com/license) ou Pexels (pexels.com/license), toutes deux réutilisables gratuitement, en citant l'auteur ; (3) utiliser des photos prises par l'équipe. En cas de remplacement, les coordonnées des calques et des points d'intérêt (fichier `js/scenes.js` et fonction `renderOverlays` de `js/game.js`) doivent être réajustées.
