const scenes = [
  {
    id: "bureau",
    title: "Le Bureau",
    background: "img/bureau.jpg",
    hotspots: [
      {
        id: "horloge",
        x: 70, y: 10, width: 8, height: 10,
        isClue: true,
        message: "L'horloge indique 25h42. Une heure qui ne devrait pas exister."
      },
      {
        id: "plante",
        x: 20, y: 60, width: 10, height: 15,
        isClue: false,
        message: "Une plante verte, banale. Rien d'anormal ici."
      },
      {
        id: "ecran",
        x: 45, y: 30, width: 15, height: 15,
        isClue: true,
        message: "L'écran affiche le même mot en boucle, sans jamais se répéter dans le même ordre."
      }
    ]
  },
  {
    id: "rue",
    title: "La Rue",
    background: "img/rue.jpg",
    hotspots: [
      {
        id: "pigeon",
        x: 30, y: 50, width: 10, height: 10,
        isClue: true,
        message: "Ce pigeon n'a pas bougé depuis votre arrivée. Il ne bougera jamais."
      },
      {
        id: "pancarte",
        x: 60, y: 20, width: 12, height: 12,
        isClue: false,
        message: "Une pancarte publicitaire banale."
      }
    ]
  }
];
