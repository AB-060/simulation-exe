/* =========================================================================
   SIMULATION.exe — Données narratives et scènes
   Coordonnées en % de la scène (ratio fixe 3:2, image 1200x800).
   ATTENTION JURY/JOUEURS : ce fichier contient les solutions.
   ========================================================================= */

const WORLD = {
  date: "jeudi 3 décembre 2026",
  time: "18:47",
  baseIteration: 47
};

/* Types d'anomalie (affichés seulement une fois l'anomalie confirmée) */
const ANOMALY_TYPES = {
  temporel: "Temporelle",
  visuel: "Visuelle",
  comportemental: "Comportementale",
  narratif: "Narrative"
};

const SCENES = [
  /* ---------------------------------------------------------------- */
  {
    id: "bureau",
    title: "Le Bureau",
    subtitle: "Siège d'ORBIS, 4e étage",
    image: "img/bureau",
    unlock: null,
    briefing: "Signalement n°1 : un agent d'entretien affirme que « le temps passe bizarrement » au 4e étage.",
    objects: [
      { id: "horloge", label: "Horloge murale", x: 22.6, y: 23.4, w: 7.4, h: 11.2,
        desc: "Une horloge sobre, cadran clair. Elle indique 18 h 47. Les aiguilles avancent… en tout cas, elles bougent.",
        anomaly: "horloge" },
      { id: "camera", label: "Caméra de surveillance", x: 66.2, y: 19.6, w: 4.6, h: 6.4,
        desc: "Une petite caméra fixée en haut du mur. Un voyant rouge est intégré sous l'objectif.",
        anomaly: "camera" },
      { id: "frigo", label: "Réfrigérateur noir", x: 67.4, y: 36.2, w: 11.4, h: 30.4,
        desc: "Un réfrigérateur américain en verre noir laqué. Ses portes reflètent la pièce comme un miroir sombre.",
        anomaly: "reflet" },
      { id: "note", label: "Note de service punaisée", x: 33.2, y: 37.2, w: 4.4, h: 8.2,
        desc: "Une note de service imprimée, punaisée au mur au-dessus de l'étagère.",
        doc: "memo", anomaly: "memo" },
      { id: "banquette", label: "Banquette", x: 0, y: 49.5, w: 9.4, h: 12.5,
        desc: "Une banquette en velours vert d'eau. Les coussins portent la marque de quelqu'un qui s'est assis là longtemps." },
      { id: "bol", label: "Bol de fruits", x: 24.4, y: 47.4, w: 4.4, h: 3.6,
        desc: "Un bol blanc, trois clémentines. L'une d'elles est entamée." },
      { id: "livres", label: "Livres", x: 29.8, y: 51.2, w: 4.4, h: 6.4,
        desc: "Des classeurs et deux livres : « Manuel de conformité ORBIS » et un roman de poche corné." },
      { id: "etagere", label: "Étagère basse", x: 10, y: 57.4, w: 19, h: 7.2,
        desc: "Des magazines d'architecture empilés. Le plus récent date d'octobre 2026." },
      { id: "couloir", label: "Fond du couloir", x: 49.6, y: 40, w: 5.6, h: 10,
        desc: "Le couloir vitré file jusqu'à une porte blanche. Les salles de réunion sont vides." },
      { id: "four", label: "Four encastré", x: 79.4, y: 36.2, w: 7, h: 10.4,
        desc: "Un four à chaleur tournante, éteint. Sa vitre reflète faiblement la fenêtre." },
      { id: "cafe", label: "Machine à café", x: 93.2, y: 42.6, w: 4.6, h: 9.6,
        desc: "Une machine à expresso. Le bac à marc est plein : la journée a été longue." },
      { id: "suspension", label: "Suspension", x: 96.4, y: 32.6, w: 3.6, h: 7.4,
        desc: "Une suspension noire au-dessus du plan de travail, allumée." }
    ]
  },
  /* ---------------------------------------------------------------- */
  {
    id: "rue",
    title: "La Rue",
    subtitle: "Vue depuis le toit d'ORBIS",
    image: "img/rue",
    unlock: { scene: "bureau", count: 2 },
    briefing: "Signalement n°2 : une riveraine dit avoir « déjà vu ce coucher de soleil, exactement le même ».",
    objects: [
      { id: "immeuble_a", label: "Immeuble blanc (droite)", x: 61.4, y: 53.8, w: 6.2, h: 14.8,
        desc: "Un immeuble blanc de six étages, aux fenêtres régulières, au pied des tours.",
        anomaly: "immeuble" },
      { id: "immeuble_b", label: "Immeuble blanc (gauche)", x: 20.6, y: 49.4, w: 6.2, h: 14.8,
        desc: "Un immeuble blanc au milieu des toits de brique, côté gauche de la vue.",
        anomaly: "immeuble" },
      { id: "enseigne", label: "Enseigne lumineuse", x: 57.2, y: 20.4, w: 8, h: 5.6,
        desc: "Un panneau à LED orange au sommet de la tour, qui alterne plusieurs informations.",
        doc: "enseigne", anomaly: "enseigne" },
      { id: "ciel", label: "Ciel", x: 24, y: 1, w: 20, h: 18,
        desc: "Un ciel pâle de fin de journée, au-dessus des tours. Des oiseaux le traversent de temps en temps.",
        anomaly: "oiseaux" },
      { id: "avenue", label: "Avenue", x: 36.6, y: 74, w: 5.4, h: 23,
        desc: "L'avenue file droit vers le couchant. Quelques voitures, des arbres roux." },
      { id: "soleil", label: "Soleil couchant", x: 43, y: 30, w: 3.6, h: 22,
        desc: "Le soleil se couche pile dans l'axe de l'avenue. Les façades de gauche sont dorées." },
      { id: "fleche", label: "Tour à flèche", x: 73.4, y: 7.6, w: 9.6, h: 12.4,
        desc: "Une tour coiffée d'une pyramide verte. Elle domine le quartier." },
      { id: "verre", label: "Tour de verre", x: 11, y: 24, w: 8, h: 20,
        desc: "Une tour vitrée qui reflète le ciel. Une antenne rouge et blanche est fixée sur le toit voisin." },
      { id: "bache", label: "Bâche bleue", x: 4.4, y: 70.6, w: 4.2, h: 5.4,
        desc: "Une bâche bleue tendue sur un toit. Des travaux, sans doute." },
      { id: "reflet_dore", label: "Reflet doré", x: 96.6, y: 38.4, w: 3.4, h: 5.4,
        desc: "Le soleil se reflète dans une fenêtre, tout à droite. Cohérent avec un couchant à l'ouest." }
    ]
  },
  /* ---------------------------------------------------------------- */
  {
    id: "appartement",
    title: "L'Appartement",
    subtitle: "Votre chambre — vous ne vous souvenez pas d'y être entré·e",
    image: "img/appartement",
    unlock: { scene: "rue", count: 2 },
    briefing: "Signalement n°3 : l'adresse est… la vôtre. Le signalement a été déposé à votre nom.",
    objects: [
      { id: "lampe", label: "Lampe de chevet", x: 64, y: 29.2, w: 9, h: 33.6,
        desc: "Une lampe en métal noir, ampoule à filament sous un globe de verre. Elle éclaire le mur d'une lumière chaude.",
        action: { id: "switch", label: "Actionner l'interrupteur" },
        anomaly: "lampe" },
      { id: "telephone", label: "Téléphone", x: 56.4, y: 60, w: 7, h: 5,
        desc: "Votre téléphone, posé face vers le haut sur la table de chevet.",
        doc: "telephone", anomaly: "telephone" },
      { id: "calendrier", label: "Calendrier", x: 29, y: 8.6, w: 9.4, h: 18,
        desc: "Un calendrier mural punaisé, ouvert sur décembre 2026. Des jours sont entourés au feutre.",
        doc: "calendrier", anomaly: "calendrier" },
      { id: "coussins", label: "Coussins", x: 0, y: 43, w: 26, h: 26,
        desc: "Des coussins bleus et un plaid à motifs géométriques, soigneusement disposés." },
      { id: "drap", label: "Lit", x: 8, y: 72, w: 40, h: 25,
        desc: "Une housse de couette blanche froissée. Le lit est défait, comme si on venait de se lever." },
      { id: "tiroir", label: "Tiroir de chevet", x: 55.4, y: 64.6, w: 21, h: 8.8,
        desc: "Vous ouvrez le tiroir : un chargeur, des bouchons d'oreilles, un carnet vierge. Vous le refermez." },
      { id: "tete", label: "Tête de lit", x: 43.4, y: 44.4, w: 7, h: 27.4,
        desc: "Une tête de lit en bois clair, simple, légèrement décalée du mur." },
      { id: "tapis", label: "Moquette", x: 52, y: 92, w: 30, h: 8,
        desc: "Une moquette grise, rase. Aucune trace de pas." },
      { id: "angle", label: "Angle du mur", x: 84.4, y: 4, w: 15.6, h: 84,
        desc: "Un pilier blanc. La lumière de la lampe s'y estompe doucement, comme il se doit." }
    ]
  }
];

/* ---------------------------------------------------------------------- */
/* ANOMALIES : hypothèses (1 correcte), indices progressifs, conditions     */
/* ---------------------------------------------------------------------- */
const ANOMALIES = {
  horloge: {
    scene: "bureau", type: "temporel", title: "L'horloge qui rembobine",
    needs: null,
    hypotheses: [
      { t: "Elle avance de quelques minutes par rapport à l'heure système.", ok: false },
      { t: "Ses aiguilles tournent dans le sens inverse : le temps recule.", ok: true },
      { t: "Elle est arrêtée, la pile est morte.", ok: false }
    ],
    hints: [
      "Le signalement parle du temps. Dans cette pièce, quelque chose le mesure.",
      "Regardez le mur sombre, à gauche du couloir.",
      "Fixez la trotteuse pendant quelques secondes. Dans quel sens tourne-t-elle ?"
    ],
    confirmed: "La trotteuse et l'aiguille des minutes tournent dans le sens antihoraire. Ici, le temps est rembobiné, pas écoulé."
  },
  camera: {
    scene: "bureau", type: "comportemental", title: "La caméra qui vous répond",
    needs: "camera",
    notReady: "Vous la regardez un moment. Rien de concret à signaler pour l'instant… Continuez votre inspection, elle sera toujours là.",
    hypotheses: [
      { t: "Elle est débranchée : le voyant ne s'allume jamais.", ok: false },
      { t: "Son voyant s'allume à chacun de vos gestes, où que vous cliquiez.", ok: true },
      { t: "Elle pivote pour suivre les personnes dans le couloir.", ok: false }
    ],
    hints: [
      "Quelqu'un — ou quelque chose — réagit à ce que vous faites.",
      "Levez les yeux, en haut à droite, près de la cuisine.",
      "Inspectez d'autres objets en gardant un œil sur le petit voyant rouge."
    ],
    confirmed: "Le voyant rouge de la caméra s'allume exactement au moment de chacun de vos clics, n'importe où dans la pièce. Ce n'est pas la pièce qui est surveillée : c'est vous."
  },
  reflet: {
    scene: "bureau", type: "visuel", title: "Le reflet sans corps",
    needs: null,
    hypotheses: [
      { t: "Le reflet montre une silhouette debout qui n'existe pas dans la pièce.", ok: true },
      { t: "La porte est mal fermée, le reflet est déformé.", ok: false },
      { t: "Le verre ne reflète pas la lumière du plafond.", ok: false }
    ],
    hints: [
      "Le verre noir dit toujours la vérité. Que montre-t-il de cette pièce ?",
      "Approchez-vous du réfrigérateur, côté gauche de ses portes.",
      "Comparez ce qui se reflète avec ce qui est réellement présent dans la pièce."
    ],
    confirmed: "Dans le reflet de la porte gauche se tient une silhouette humaine, immobile. La pièce, elle, est vide. Le reflet est calculé à partir d'une position… la vôtre ?"
  },
  memo: {
    scene: "bureau", type: "narratif", title: "La note venue de demain",
    needs: "memo",
    notReady: "Lisez d'abord le document en entier.",
    hypotheses: [
      { t: "La note n'est pas signée, elle n'a aucune valeur.", ok: false },
      { t: "Elle est datée du lendemain et évoque « l'incident d'hier soir ».", ok: true },
      { t: "Le numéro de bureau mentionné n'existe pas.", ok: false }
    ],
    hints: [
      "Un document de cette pièce en sait plus qu'il ne devrait.",
      "Il est punaisé au mur, au-dessus de l'étagère.",
      "Comparez sa date avec la date du jour, affichée en haut de l'écran."
    ],
    confirmed: "La note de service est datée du vendredi 4 décembre 2026 — demain — et décrit « la panne générale d'hier soir à 18 h 47 ». Quelqu'un a déjà vécu la suite de cette journée."
  },
  immeuble: {
    scene: "rue", type: "visuel", title: "L'immeuble copié-collé",
    needs: null,
    hypotheses: [
      { t: "Il est en travaux : sa façade est neuve.", ok: false },
      { t: "Il n'est pas éclairé par le soleil couchant.", ok: false },
      { t: "Un second immeuble lui est identique au pixel près, ailleurs dans la vue.", ok: true }
    ],
    hints: [
      "Une ville réelle ne se répète jamais exactement.",
      "Comparez les petits immeubles blancs de la vue entre eux.",
      "Un bloc à gauche, au milieu des toits de brique, devrait vous rappeler quelqu'un."
    ],
    confirmed: "Deux immeubles blancs, à deux endroits opposés de la vue, sont strictement identiques : mêmes fenêtres, mêmes ombres, même éclairage. La texture a été dupliquée."
  },
  oiseaux: {
    scene: "rue", type: "temporel", title: "Le vol en boucle",
    needs: "oiseaux",
    notReady: "Le ciel est calme pour le moment. Prenez le temps d'observer…",
    hypotheses: [
      { t: "Ce sont des oiseaux migrateurs qui tournent au-dessus du quartier.", ok: false },
      { t: "Ce sont des drones de surveillance, à cause de leur vol régulier.", ok: false },
      { t: "Le même passage se rejoue à l'identique, jusqu'au même « saut » d'un oiseau.", ok: true }
    ],
    hints: [
      "Ce qui se répète à l'identique n'est pas vivant.",
      "Levez les yeux vers le ciel, et patientez.",
      "Regardez passer le vol deux fois. Suivez le troisième oiseau."
    ],
    confirmed: "Le vol d'oiseaux repasse toutes les quelques secondes, sur la même trajectoire, au même rythme ; le troisième oiseau « saute » au même endroit à chaque passage. C'est une animation en boucle, pas un vol."
  },
  enseigne: {
    scene: "rue", type: "narratif", title: "La météo contradictoire",
    needs: "enseigne",
    notReady: "Laissez défiler l'affichage en entier avant de conclure.",
    hypotheses: [
      { t: "L'heure affichée ne correspond pas à l'heure du jour.", ok: false },
      { t: "La température affichée contredit la saison et le bulletin de la note de service.", ok: true },
      { t: "Le panneau affiche une publicité pour une marque inexistante.", ok: false }
    ],
    hints: [
      "Deux sources d'information ne racontent pas la même histoire.",
      "L'enseigne lumineuse au sommet de la tour centrale affiche plusieurs choses.",
      "Rapprochez ce qu'elle affiche des arbres roux… et de la note de service du bureau."
    ],
    confirmed: "L'enseigne annonce 31 °C un 3 décembre, au-dessus d'arbres en feuillage d'automne. La note de service du bureau prévoyait −2 °C et de la neige. Et le soleil se couche à 18 h 47, en plein hiver. Les paramètres climatiques de la simulation ne sont pas synchronisés."
  },
  lampe: {
    scene: "appartement", type: "visuel", title: "La lumière sans source",
    needs: "lampe",
    notReady: "Elle a l'air normale. Avez-vous essayé de vous en servir ?",
    hypotheses: [
      { t: "L'ampoule grille et clignote.", ok: false },
      { t: "La lampe n'est reliée à aucune prise.", ok: false },
      { t: "Le halo reste sur le mur alors que l'ampoule est éteinte.", ok: true }
    ],
    hints: [
      "Ici, la lumière n'obéit pas à sa source.",
      "La lampe de chevet mérite qu'on s'en serve.",
      "Éteignez-la, puis regardez le mur, pas l'ampoule."
    ],
    confirmed: "Quand on éteint la lampe, l'ampoule devient noire… mais le halo chaud reste peint sur le mur. L'éclairage de la pièce est « cuit » dans le décor, il ne dépend pas de la lampe."
  },
  telephone: {
    scene: "appartement", type: "narratif", title: "Le message de vous-même",
    needs: "telephone",
    notReady: "L'écran est noir. Rien à signaler… pour l'instant.",
    hypotheses: [
      { t: "Le message vient d'un numéro inconnu, sans doute une arnaque.", ok: false },
      { t: "Le message a été envoyé depuis votre propre numéro, et il est daté de demain.", ok: true },
      { t: "Le téléphone affiche une heure différente de celle de l'horloge du bureau.", ok: false }
    ],
    hints: [
      "Certaines choses ne changent que lorsqu'on ne les regarde pas.",
      "Quittez l'appartement, allez ailleurs, puis revenez.",
      "Le téléphone, sur la table de chevet, a reçu quelque chose en votre absence."
    ],
    confirmed: "Pendant votre absence, le téléphone a reçu un message. Expéditeur : votre propre numéro. Date d'envoi : demain, 07 h 12. Il vous donne le numéro de l'itération en cours."
  },
  calendrier: {
    scene: "appartement", type: "temporel", title: "Le jour en double",
    needs: "calendrier",
    notReady: "Regardez-le de plus près avant de conclure.",
    hypotheses: [
      { t: "Le mois de décembre y compte seulement 30 jours.", ok: false },
      { t: "L'année imprimée n'est pas la bonne.", ok: false },
      { t: "Le 3 décembre y figure deux fois de suite, entouré deux fois.", ok: true }
    ],
    hints: [
      "Une journée de trop s'est glissée quelque part.",
      "Le calendrier mural, au-dessus du lit.",
      "Lisez la première semaine jour par jour."
    ],
    confirmed: "Sur le calendrier, la case « 3 » apparaît deux fois de suite (jeudi et vendredi), toutes deux entourées. Le mois est imprimé autour d'une journée qui se répète."
  }
};

/* Documents consultables (affichés dans le panneau d'inspection et le carnet) */
const DOCUMENTS = {
  memo: { title: "Note de service ORBIS", scene: "bureau" },
  enseigne: { title: "Enseigne de la tour", scene: "rue" },
  telephone: { title: "Notification du téléphone", scene: "appartement" },
  calendrier: { title: "Calendrier de décembre", scene: "appartement" }
};

/* Questions du rapport final */
const REPORT = [
  {
    id: "temps",
    q: "Le temps de ce monde est-il fiable ? Choisissez la preuve qui le démontre le mieux.",
    kind: "evidence",
    valid: ["horloge", "oiseaux", "calendrier", "memo"],
    feedbackBad: "Cette preuve est réelle, mais elle ne dit rien du temps. Cherchez ce qui recule, se répète ou vient de demain."
  },
  {
    id: "iteration",
    q: "Quel est le numéro de l'itération en cours ?",
    kind: "number",
    feedbackBad: "Ce nombre ne correspond à rien dans vos preuves. Quelqu'un vous l'a écrit noir sur blanc."
  },
  {
    id: "auteur",
    q: "Qui a laissé les messages que vous avez trouvés ?",
    kind: "choice",
    options: [
      { t: "Un collègue d'ORBIS qui vous fait une blague.", ok: false },
      { t: "Vous-même, lors d'une itération précédente.", ok: true },
      { t: "Personne : ce sont des coïncidences.", ok: false }
    ],
    feedbackBad: "Relisez l'expéditeur du message reçu sur le téléphone."
  }
];

const CONCLUSION_MIN = 7;           // anomalies minimum pour ouvrir le rapport
const CONCLUSION_REQUIRED = ["telephone"]; // preuve indispensable
