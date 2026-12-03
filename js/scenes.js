const scenes = [
  {
    id: "bureau",
    title: "Le Bureau",
    background: "img/bureau.jpg",
    hotspots: [
      { id: "detecteur", x: 70, y: 10, width: 10, height: 10, isClue: true,
        message: "Ce détecteur de fumée au plafond clignote d'une couleur qui n'existe dans aucun modèle commercialisé." },
      { id: "lampes", x: 45, y: 25, width: 16, height: 18, isClue: true,
        message: "Les lampes suspendues projettent leur ombre dans la direction opposée à leur propre lumière." },
      { id: "etagere", x: 22, y: 68, width: 12, height: 15, isClue: false,
        message: "Une étagère avec quelques livres et un bol de fruits. Rien d'anormal ici." },
      { id: "bol", x: 23, y: 58, width: 8, height: 6, isClue: false,
        message: "Ce bol de fruits est exactement à la même place et dans la même orientation que lorsque vous êtes entré, à la seconde près." }
    ]
  },
  {
    id: "rue",
    title: "La Rue",
    background: "img/rue.jpg",
    hotspots: [
      { id: "immeuble_blanc", x: 32, y: 62, width: 10, height: 12, isClue: true,
        message: "Ce petit immeuble blanc apparaît sur la photo, mais ne figure sur aucun plan cadastral de la ville." },
      { id: "panneau_allianz", x: 60, y: 38, width: 12, height: 10, isClue: true,
        message: "Le logo de cette tour change légèrement de forme si vous regardez ailleurs puis revenez dessus." },
      { id: "ciel", x: 50, y: 10, width: 20, height: 10, isClue: false,
        message: "Un ciel dégagé, baigné de lumière dorée. Rien de particulier." }
    ]
  },
  {
    id: "appartement",
    title: "L'Appartement",
    background: "img/appartement.jpg",
    hotspots: [
      { id: "lampe", x: 68, y: 35, width: 14, height: 20, isClue: true,
        message: "Cette lampe reste allumée alors que vous êtes certain de ne jamais l'avoir branchée." },
      { id: "tiroir", x: 70, y: 70, width: 14, height: 12, isClue: true,
        message: "Ce tiroir entrouvert ne s'ouvre ni ne se ferme jamais, quel que soit le nombre de fois où vous cliquez dessus." },
      { id: "coussin", x: 15, y: 65, width: 15, height: 15, isClue: false,
        message: "Des coussins décoratifs sur le lit. Rien d'anormal ici." }
    ]
  }
];
