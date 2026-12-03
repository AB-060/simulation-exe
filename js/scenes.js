const scenes = [
  {
    id: "bureau",
    title: "Le Bureau",
    background: "img/bureau.jpg",
    hotspots: [
      { id: "horloge", x: 72, y: 8, width: 10, height: 12, isClue: true,
        message: "L'horloge indique 25h42. Une heure qui ne devrait pas exister." },
      { id: "plante", x: 15, y: 65, width: 10, height: 15, isClue: false,
        message: "Une plante verte, banale. Rien d'anormal ici." },
      { id: "ecran", x: 42, y: 35, width: 16, height: 16, isClue: true,
        message: "L'écran affiche le même mot en boucle, sans jamais se répéter dans le même ordre." },
      { id: "ombre", x: 85, y: 70, width: 10, height: 20, isClue: true,
        message: "Une ombre humaine se projette au sol, mais personne ne se trouve à proximité pour la projeter." }
    ]
  },
  {
    id: "rue",
    title: "La Rue",
    background: "img/rue.jpg",
    hotspots: [
      { id: "pigeon", x: 25, y: 55, width: 10, height: 10, isClue: true,
        message: "Ce pigeon n'a pas bougé depuis votre arrivée. Il ne bougera jamais." },
      { id: "pancarte", x: 60, y: 20, width: 12, height: 12, isClue: false,
        message: "Une pancarte publicitaire banale." },
      { id: "fenetre", x: 10, y: 15, width: 12, height: 18, isClue: true,
        message: "Cette fenêtre reflète un ciel bleu, alors qu'il pleut à cet instant précis." }
    ]
  },
  {
    id: "appartement",
    title: "L'Appartement",
    background: "img/appartement.jpg",
    hotspots: [
      { id: "photo", x: 30, y: 40, width: 14, height: 14, isClue: true,
        message: "Sur cette photo de famille, vous reconnaissez votre visage, mais vous n'avez aucun souvenir d'avoir été photographié ici." },
      { id: "livre", x: 65, y: 70, width: 10, height: 10, isClue: false,
        message: "Un livre ouvert sur une table basse. Rien de particulier." },
      { id: "miroir", x: 50, y: 20, width: 15, height: 25, isClue: true,
        message: "Dans le miroir, votre reflet cligne des yeux une fraction de seconde après vous." }
    ]
  }
];
