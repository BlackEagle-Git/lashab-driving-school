// Content of the 20 exam tests, transcribed from the training-book pages in
// /tests (test 1 → test 20). Every page holds the 16 numbered panels printed
// in its top grid, then the 8 "Ordre de passage" situations below it.
//
// The panels are stored as ids from the sign catalogue (src/lib/signs.ts) in
// the exact order printed on the page (left to right, top row then bottom row),
// so a test always shows the 16 panels of that page, in that order. The book
// prints the same sign more than once on some pages (for example "autres
// dangers" or "sens interdit"); those repeats are kept as printed.
//
// Panels that had no equivalent in the catalogue (police halt, chevron bend
// marker, end-of-minimum-speed, end-of-obligation, end-of-90, bicycle parking,
// road-closed barrier, information point, end of HGV overtaking ban, end of
// pedestrian path, end of horn ban, 70 m spacing, end of weight limit) were
// added to the catalogue with artwork drawn for this project.
//
// The situations are stored as scenario ids from src/lib/scenarios.ts: the
// legacy list is kept for the content check, the quiz itself uses the picture
// situations of src/lib/examSituations.ts.

export type BookTest = {
  /** 16 panel ids, left to right then next row, as printed. */
  panels: string[];
  /** 8 situation ids, in the printed order. */
  scenarios: string[];
};

export const BOOK_TESTS: BookTest[] = [
  // TEST N°1
  {
    panels: ["A14", "B2a", "F-poids", "B21a1", "F-toutes", "AB1", "F-depassement-PL", "C-taxi", "F-cycles", "F-obligation", "B22a", "F-toutes", "D-accidents", "B9b", "A18", "B-zone30"],
    scenarios: ["p-droite-2", "p-giratoire-ordre", "p-feu-clignotant", "p-cedez-passage", "p-stop-prioritaire", "l4-depassement", "p-tourne-gauche-face", "p-montagne"],
  },
  // TEST N°2
  {
    panels: ["B-vitesse-min", "F-vitesse", "AB6", "D-giratoire", "AB7", "B21a1", "AB2", "B2a", "A1c", "C20c", "B8", "B1", "B14-30", "B3", "F-depassement", "B3a"],
    scenarios: ["p-droite-3", "p-cedez-passage", "p-feu-clignotant", "p-stop-double", "p-giratoire-ordre", "p-agent", "p-retrecissement-cede", "p-route-prioritaire"],
  },
  // TEST N°3
  {
    panels: ["C-vitesse-70", "D-bouchons", "A13b", "A7", "AB1", "F-vitesse-min", "C111", "B14-70", "B2c", "B21-3", "B21-1", "F-avertisseur", "B1", "F-vitesse-110", "J1", "B10a"],
    scenarios: ["p-giratoire-ordre", "p-feu-clignotant", "p-droite-2", "p-stop-prioritaire", "l4-depassement", "p-cycliste-piste", "p-montagne", "p-agent"],
  },
  // TEST N°4
  {
    panels: ["A3", "B14-90", "A4", "B10a", "B10a", "B3", "F-90", "C-info", "C-voies", "A13b", "F-obligation", "D-travaux", "J1", "B6d", "C108", "D-verglas"],
    scenarios: ["p-droite-3", "p-cedez-passage", "p-feu-clignotant", "p-tourne-gauche-face", "p-ambulance", "p-stop-double", "p-montagne", "p-retrecissement-cede"],
  },
  // TEST N°5
  {
    panels: ["B1", "F-toutes", "B15", "A14", "A14", "C1b", "D-giratoire", "CE7", "B22b", "C20a", "AB5", "F-vitesse-110", "A4", "C-taxi", "C-barrage", "F-vitesse-min"],
    scenarios: ["p-giratoire-ordre", "p-droite-2", "p-feu-clignotant", "p-stop-prioritaire", "p-agent", "p-tourne-gauche-face", "p-route-prioritaire", "p-cycliste-piste"],
  },
  // TEST N°6
  {
    panels: ["B8", "B13", "C27", "A13b", "A4", "C-parking-velo", "A8", "B7", "AB6", "AB7", "J-chevrons", "B14-90", "B-vitesse-min", "F-vitesse30", "B3", "F-depassement-PL"],
    scenarios: ["p-cedez-passage", "p-droite-3", "p-feu-clignotant", "p-stop-double", "p-montagne", "p-retrecissement-priorite", "p-agent", "p-blocage-4"],
  },
  // TEST N°7
  {
    panels: ["D-giratoire", "C20a", "F-pietons", "AB3a", "C107", "CE3a", "A13b", "C-espacement", "A1a", "F-obligation", "B22b", "F-depassement", "B9b", "C111", "A6", "C-parking-velo"],
    scenarios: ["p-giratoire-ordre", "p-droite-2", "p-feu-clignotant", "p-stop-prioritaire", "p-cycliste-piste", "p-tourne-gauche-face", "p-route-prioritaire", "p-bus-arret"],
  },
  // TEST N°8
  {
    panels: ["B13", "C13a", "C-barrage", "B2a", "F-vitesse-110", "A13b", "C-parking-velo", "A6", "B14-90", "A2b", "A4", "B22a", "F-cycles", "J1", "C-barrage", "A3a"],
    scenarios: ["p-droite-3", "p-cedez-passage", "p-stop-double", "p-feu-clignotant", "p-giratoire-ordre", "l4-depassement", "p-retrecissement-cede", "p-agent"],
  },
  // TEST N°9
  {
    panels: ["B9a", "F-toutes", "J-chevrons", "A1b", "B6d", "A19", "A6", "C20a", "A13b", "F-vitesse-min", "F-vitesse30", "J1", "F-obligation", "A4", "C107", "B0"],
    scenarios: ["p-droite-2", "p-feu-clignotant", "p-stop-prioritaire", "p-giratoire-ordre", "p-tourne-gauche-face", "p-cycliste-piste", "p-route-prioritaire", "p-blocage-4"],
  },
  // TEST N°10
  {
    panels: ["C-vitesse-70", "B-vitesse-min", "C-route", "A7", "AB1", "A1a", "C111", "B14-70", "B2c", "A14", "B21-1", "F-obligation", "B1", "B15", "J1", "B10a"],
    scenarios: ["p-cedez-passage", "p-droite-3", "p-feu-clignotant", "p-stop-double", "p-giratoire-ordre", "p-agent", "p-montagne", "p-retrecissement-priorite"],
  },
  // TEST N°11
  {
    panels: ["C1b", "B9b", "B22a", "A1a", "F-vitesse-min", "A4", "J1", "D-descente", "C1a", "A3", "B9a", "A1a", "A15a1", "B9bus", "B22d", "C27"],
    scenarios: ["p-droite-2", "p-stop-prioritaire", "p-feu-clignotant", "p-giratoire-ordre", "p-tourne-gauche-face", "p-bus-arret", "p-route-prioritaire", "p-cycliste-piste"],
  },
  // TEST N°12
  {
    panels: ["A13b", "B1", "B21a2", "C-taxi", "C-route", "D-quai", "A4", "B1", "B18", "B-vitesse-min", "F-vitesse-110", "C111", "C-borne", "J1", "J-chevrons", "C20c"],
    scenarios: ["p-giratoire-ordre", "p-cedez-passage", "p-droite-3", "p-feu-clignotant", "p-stop-double", "p-retrecissement-cede", "p-agent", "l4-depassement"],
  },
  // TEST N°13
  {
    panels: ["A1a", "A1b", "B0", "F-depassement", "F-pietons", "D-giratoire", "CE3a", "J1", "B1", "F-obligation", "B22b", "C20a", "A19", "AB3a", "C107", "AB4"],
    scenarios: ["p-droite-2", "l4-depassement", "p-feu-clignotant", "p-montagne", "p-cedez-passage", "p-route-prioritaire", "p-agent", "p-retrecissement-cede"],
  },
  // TEST N°14
  {
    panels: ["A1d", "B21-1", "F-depassement", "D-giratoire", "B6d", "F-vitesse30", "AB2", "CE1", "A1c", "C20c", "AB6", "B1", "B14-30", "B-vitesse-min", "A13b", "AB5"],
    scenarios: ["p-giratoire-ordre", "p-droite-2", "p-feu-clignotant", "p-stop-prioritaire", "l4-distance", "p-stop-double", "p-tourne-gauche-face", "p-cycliste-piste"],
  },
  // TEST N°15
  {
    panels: ["C1b", "B9b", "B22a", "A1a", "F-vitesse-min", "A4", "J1", "D-descente", "C1a", "A13a", "B9a", "A1a", "A15a1", "B9bus", "B22d", "C27"],
    scenarios: ["p-feu-clignotant", "p-montagne", "p-droite-2", "p-tourne-gauche-face", "p-giratoire-ordre", "p-cedez-passage", "l4-depassement", "p-stop-prioritaire"],
  },
  // TEST N°16
  {
    panels: ["A14", "B2a", "B10a", "B21a1", "F-toutes", "AB1", "F-depassement-PL", "C-taxi", "F-cycles", "F-obligation", "B22a", "F-toutes", "D-accidents", "B9b", "A18", "B-zone30"],
    scenarios: ["p-cycliste-piste", "p-blocage-4", "p-route-prioritaire", "l4-depassement", "p-cedez-passage", "p-retrecissement-cede", "p-agent", "p-stop-double"],
  },
  // TEST N°17
  {
    panels: ["B9carav", "C-douane", "D-avions", "C-police", "D-travaux", "B26", "C-route", "J-chevrons", "D-cavaliers", "A19", "C-barrage", "B2c", "B21a2", "F-vitesse", "C111", "A3a"],
    scenarios: ["p-droite-3", "p-cedez-passage", "p-tourne-gauche-face", "p-ambulance", "p-stop-prioritaire", "p-montagne", "p-feu-clignotant", "p-retrecissement-priorite"],
  },
  // TEST N°18
  {
    panels: ["A3", "C12", "B21d", "B7", "J1", "F-vitesse-110", "F-vitesse-min", "A13b", "A3", "B21b", "AB1", "C-route", "CE2a", "F-vitesse30", "B-vitesse-min", "B14-30"],
    scenarios: ["p-cedez-passage", "p-stop-prioritaire", "p-giratoire-ordre", "p-feu-clignotant", "p-blocage-4", "p-stop-double", "p-route-prioritaire", "p-agent"],
  },
  // TEST N°19
  {
    panels: ["B1", "F-toutes", "B15", "A14", "A14", "A13b", "J-chevrons", "CE7", "B22b", "C20a", "C-douane", "A4", "A4", "C-taxi", "C-barrage", "C-deviation"],
    scenarios: ["p-giratoire-ordre", "p-droite-3", "p-cedez-passage", "p-feu-clignotant", "p-agent", "p-stop-double", "p-tram-priorite", "p-retrecissement-cede"],
  },
  // TEST N°20
  {
    panels: ["C-vitesse-70", "A1a", "C-route", "A7", "AB1", "C27b", "C111", "B14-70", "B2c", "A13b", "B21-1", "B7", "B1", "B15", "J1", "B10a"],
    scenarios: ["p-giratoire-ordre", "p-droite-3", "p-feu-clignotant", "l4-depassement", "p-cedez-passage", "p-route-prioritaire", "p-agent", "p-stop-prioritaire"],
  },
];
