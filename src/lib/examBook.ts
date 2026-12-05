// Content of the 20 exam tests, transcribed from the training-book pages in
// /tests (test 1 → test 20). Every page holds the 16 numbered panels printed
// in its top grid, then the 8 "Ordre de passage" situations below it.
//
// The panels are stored as ids from the sign catalogue (src/lib/signs.ts) in
// the exact order of the page, so a test always asks the same 16 panels in the
// same sequence. The situations are stored as scenario ids from
// src/lib/scenarios.ts: the closest modelled scene is used for each printed
// situation (the book drawings are not available as 3D scenes).
//
// A few printed panels have no exact catalogue equivalent (speed advice,
// customs/police halt, taxi stand, kilometre marker, lane speeds, marker post,
// route cartouche, end-of-110). Those entries were added to the catalogue with
// artwork drawn for this project.

export type BookTest = {
  /** 16 panel ids, left to right then next row, as printed. */
  panels: string[];
  /** 8 situation ids, in the printed order. */
  scenarios: string[];
};

export const BOOK_TESTS: BookTest[] = [
  // TEST N°1
  {
    panels: ["A14", "B2a", "F-toutes", "B21a1", "F-toutes", "D-croix", "F-depassement", "C-taxi", "F-cycles", "F-arret", "B22a", "F-stationnement", "CE2a", "B9b", "A18", "B-zone30"],
    scenarios: ["p-droite-2", "p-giratoire-ordre", "p-feu-clignotant", "p-cedez-passage", "p-stop-prioritaire", "l4-depassement", "p-tourne-gauche-face", "p-montagne"],
  },
  // TEST N°2
  {
    panels: ["B-vitesse-min", "F-vitesse", "AB6", "D-giratoire", "AB7", "B21a1", "AB2", "B2b", "A1c", "C20c", "B8", "B1", "B14-30", "B3", "F-depassement", "B3a"],
    scenarios: ["p-droite-3", "p-cedez-passage", "p-feu-clignotant", "p-stop-double", "p-giratoire-ordre", "p-agent", "p-retrecissement-cede", "p-route-prioritaire"],
  },
  // TEST N°3
  {
    panels: ["C-vitesse-70", "D-bouchons", "A13b", "A7", "D-croix", "F-toutes", "C111", "B14-70", "B2c", "AB6", "B21-1", "B7", "B1", "F-vitesse-110", "AB7", "B10a"],
    scenarios: ["p-giratoire-ordre", "p-feu-clignotant", "p-droite-2", "p-stop-prioritaire", "l4-depassement", "p-cycliste-piste", "p-montagne", "p-agent"],
  },
  // TEST N°4
  {
    panels: ["A3", "B14-90", "A4", "B10a", "B10a", "B3", "F-vitesse", "CE10", "C-voies", "A13b", "B7", "D-travaux", "J1", "B6d", "C108", "D-verglas"],
    scenarios: ["p-droite-3", "p-cedez-passage", "p-feu-clignotant", "p-tourne-gauche-face", "p-ambulance", "p-stop-double", "p-montagne", "p-retrecissement-cede"],
  },
  // TEST N°5
  {
    panels: ["B1", "F-toutes", "B15", "A14", "A14", "C1b", "D-giratoire", "CE7", "B22b", "C20a", "AB5", "F-vitesse-110", "A4", "C-taxi", "A7", "B-vitesse-min"],
    scenarios: ["p-giratoire-ordre", "p-droite-2", "p-feu-clignotant", "p-stop-prioritaire", "p-agent", "p-tourne-gauche-face", "p-route-prioritaire", "p-cycliste-piste"],
  },
  // TEST N°6
  {
    panels: ["B8", "B13", "C27", "A13b", "D-descente", "C1d", "A7", "B7", "AB6", "AB7", "J1", "B14-90", "B-vitesse-min", "F-vitesse30", "B3", "F-depassement"],
    scenarios: ["p-cedez-passage", "p-droite-3", "p-feu-clignotant", "p-stop-double", "p-montagne", "p-retrecissement-priorite", "p-agent", "p-blocage-4"],
  },
  // TEST N°7
  {
    panels: ["D-giratoire", "C20a", "F-toutes", "AB3a", "C107", "CE3a", "A13b", "B11", "A1b", "F-toutes", "B22b", "F-depassement", "B9b", "C111", "A7", "C1a"],
    scenarios: ["p-giratoire-ordre", "p-droite-2", "p-feu-clignotant", "p-stop-prioritaire", "p-cycliste-piste", "p-tourne-gauche-face", "p-route-prioritaire", "p-bus-arret"],
  },
  // TEST N°8
  {
    panels: ["B13", "C13a", "J1", "B2b", "F-vitesse-110", "A13b", "C1a", "A7", "B14-90", "A6", "A4", "B22a", "F-cycles", "AB7", "A7", "A3"],
    scenarios: ["p-droite-3", "p-cedez-passage", "p-stop-double", "p-feu-clignotant", "p-giratoire-ordre", "l4-depassement", "p-retrecissement-cede", "p-agent"],
  },
  // TEST N°9
  {
    panels: ["B9a", "F-toutes", "J1", "A1b", "B6d", "D-travaux", "B18", "C20a", "A13b", "F-toutes", "F-vitesse30", "AB7", "F-toutes", "A4", "C107", "B0"],
    scenarios: ["p-droite-2", "p-feu-clignotant", "p-stop-prioritaire", "p-giratoire-ordre", "p-tourne-gauche-face", "p-cycliste-piste", "p-route-prioritaire", "p-blocage-4"],
  },
  // TEST N°10
  {
    panels: ["C-vitesse-70", "B-vitesse-min", "C-route", "A7", "D-croix", "A1a", "C111", "B14-70", "B2c", "A14", "B21-1", "B7", "B1", "B15", "AB7", "B10a"],
    scenarios: ["p-cedez-passage", "p-droite-3", "p-feu-clignotant", "p-stop-double", "p-giratoire-ordre", "p-agent", "p-montagne", "p-retrecissement-priorite"],
  },
  // TEST N°11
  {
    panels: ["C1b", "B9b", "B22a", "A1b", "F-toutes", "A4", "AB7", "A4", "C1a", "A3", "B9a", "A1a", "A15a1", "B9bus", "B22d", "C27"],
    scenarios: ["p-droite-2", "p-stop-prioritaire", "p-feu-clignotant", "p-giratoire-ordre", "p-tourne-gauche-face", "p-bus-arret", "p-route-prioritaire", "p-cycliste-piste"],
  },
  // TEST N°12
  {
    panels: ["A13b", "B1", "B21a2", "C-taxi", "C-borne", "A6", "A2a", "B1", "B18", "B-vitesse-min", "F-vitesse-110", "C111", "C-borne", "J1", "C20a", "C20c"],
    scenarios: ["p-giratoire-ordre", "p-cedez-passage", "p-droite-3", "p-feu-clignotant", "p-stop-double", "p-retrecissement-cede", "p-agent", "l4-depassement"],
  },
  // TEST N°13
  {
    panels: ["A1a", "A1b", "B0", "F-depassement", "F-toutes", "D-giratoire", "CE3a", "J1", "B1", "F-toutes", "B22b", "C20a", "D-travaux", "AB3a", "C107", "AB4"],
    scenarios: ["p-droite-2", "l4-depassement", "p-feu-clignotant", "p-montagne", "p-cedez-passage", "p-route-prioritaire", "p-agent", "p-retrecissement-cede"],
  },
  // TEST N°14
  {
    panels: ["A1d", "B21-1", "F-depassement", "D-giratoire", "B6d", "F-vitesse30", "AB2", "CE1", "A1c", "C20c", "AB6", "B1", "B14-30", "B-vitesse-min", "A13b", "AB5"],
    scenarios: ["p-giratoire-ordre", "p-droite-2", "p-feu-clignotant", "p-stop-prioritaire", "l4-distance", "p-stop-double", "p-tourne-gauche-face", "p-cycliste-piste"],
  },
  // TEST N°15
  {
    panels: ["C1b", "B9b", "B22a", "A1b", "F-toutes", "A4", "AB7", "D-quai", "C1a", "A13a", "B9a", "A1a", "A15a1", "B9bus", "B22d", "C27"],
    scenarios: ["p-feu-clignotant", "p-montagne", "p-droite-2", "p-tourne-gauche-face", "p-giratoire-ordre", "p-cedez-passage", "l4-depassement", "p-stop-prioritaire"],
  },
  // TEST N°16
  {
    panels: ["A14", "B2a", "F-toutes", "B21a1", "F-toutes", "D-croix", "F-depassement", "C-taxi", "F-cycles", "F-arret", "B22a", "F-stationnement", "D-accidents", "B9b", "A18", "B-zone30"],
    scenarios: ["p-cycliste-piste", "p-blocage-4", "p-route-prioritaire", "l4-depassement", "p-cedez-passage", "p-retrecissement-cede", "p-agent", "p-stop-double"],
  },
  // TEST N°17
  {
    panels: ["B9carav", "C-douane", "D-avions", "C-douane", "D-travaux", "B26", "C-borne", "J1", "D-cavaliers", "D-deformee", "D-gravillons", "B2c", "B21a2", "F-vitesse", "C111", "A3"],
    scenarios: ["p-droite-3", "p-cedez-passage", "p-tourne-gauche-face", "p-ambulance", "p-stop-prioritaire", "p-montagne", "p-feu-clignotant", "p-retrecissement-priorite"],
  },
  // TEST N°18
  {
    panels: ["A3", "C12", "B21c2", "B7", "J1", "F-vitesse-110", "B-vitesse-min", "A13b", "A3", "C1a", "B21-1", "C-route", "CE2a", "AB6", "AB7", "B10a"],
    scenarios: ["p-cedez-passage", "p-stop-prioritaire", "p-giratoire-ordre", "p-feu-clignotant", "p-blocage-4", "p-stop-double", "p-route-prioritaire", "p-agent"],
  },
  // TEST N°19
  {
    panels: ["B1", "F-toutes", "B15", "A14", "A14", "A13b", "J1", "CE7", "B22b", "C20a", "C-douane", "A4", "A4", "C-taxi", "C20a", "C-deviation"],
    scenarios: ["p-giratoire-ordre", "p-droite-3", "p-cedez-passage", "p-feu-clignotant", "p-agent", "p-stop-double", "p-tram-priorite", "p-retrecissement-cede"],
  },
  // TEST N°20
  {
    panels: ["C-vitesse-70", "A1a", "CE13", "A7", "D-croix", "C27b", "C111", "B14-70", "B2c", "A13b", "B21-1", "B7", "B1", "B15", "AB7", "B10a"],
    scenarios: ["p-giratoire-ordre", "p-droite-3", "p-feu-clignotant", "l4-depassement", "p-cedez-passage", "p-route-prioritaire", "p-agent", "p-stop-prioritaire"],
  },
];
