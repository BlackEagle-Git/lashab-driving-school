// The 8 situations printed at the bottom of each book test page.
// Each test shows its own picture, cropped from the page (/public/exams), and
// asks the question that goes with it. Wording is shared between tests through
// the small vocabulary below, so the same rule always reads the same way.

export type Bilingual = { fr: string; ar: string };

export type BookSituation = {
  /** key of the correct answer in SIT_ANSWERS */
  correct: string;
  /** keys of the two wrong answers */
  wrong: [string, string];
  /** key of the explanation in SIT_RULES */
  rule: string;
};

export const SIT_ANSWERS: Record<string, Bilingual> = {
  you: { fr: "Vous", ar: "أنت" },
  ring: { fr: "Le véhicule déjà engagé sur l'anneau", ar: "السيارة الموجودة أصلاً في المدار" },
  right: { fr: "Le véhicule venant de votre droite", ar: "السيارة القادمة من يمينك" },
  left: { fr: "Le véhicule venant de votre gauche", ar: "السيارة القادمة من يسارك" },
  opposite: { fr: "Le véhicule venant en sens inverse", ar: "السيارة القادمة من الاتجاه المعاكس" },
  priority: { fr: "Le véhicule qui circule sur la route prioritaire", ar: "السيارة التي تسير على الطريق ذات الأولوية" },
  ped: { fr: "Le piéton", ar: "الراجل" },
  cyclist: { fr: "Le cycliste", ar: "الدراج" },
  agent: { fr: "L'agent de la circulation", ar: "شرطي المرور" },
  front: { fr: "Le véhicule qui vous précède", ar: "السيارة التي أمامك" },
  both: { fr: "Les deux en même temps", ar: "كلاهما في الوقت نفسه" },
  fastest: { fr: "Le véhicule le plus rapide", ar: "السيارة الأسرع" },
  biggest: { fr: "Le véhicule le plus lourd", ar: "السيارة الأثقل" },
  slow: { fr: "Je ralentis et je contrôle", ar: "أخفف السرعة وأتحقق" },
  wait: { fr: "Je m'arrête et j'attends", ar: "أتوقف وأنتظر" },
  giveWay: { fr: "Je cède le passage", ar: "أتنازل عن الأولوية" },
  lane: { fr: "Je reste dans ma voie et je contrôle avant de changer", ar: "أبقى في مساري وأتحقق قبل التغيير" },
  distSec: { fr: "De la vitesse et de l'état de la chaussée", ar: "من السرعة وحالة الطريق" },
  color: { fr: "De la couleur du véhicule", ar: "من لون السيارة" },
  passengers: { fr: "Du nombre de passagers", ar: "من عدد الركاب" },
};

export const SIT_RULES: Record<string, Bilingual> = {
  rb: {
    fr: "À l'entrée d'un carrefour à sens giratoire, vous cédez le passage aux véhicules déjà engagés sur l'anneau.",
    ar: "عند مدخل دوار، تتنازل عن الأولوية للسيارات الموجودة أصلاً في المدار.",
  },
  rightX: {
    fr: "Sans autre signalisation, la priorité à droite s'applique : le véhicule venant de votre droite passe en premier.",
    ar: "في غياب إشارة أخرى، تُطبَّق أولوية اليمين: السيارة القادمة من يمينك تمر أولاً.",
  },
  stop: {
    fr: "Le panneau STOP impose l'arrêt complet : vous laissez passer les véhicules de la route prioritaire.",
    ar: "لوحة STOP تفرض التوقف التام: تترك المرور للسيارات التي تسير على الطريق ذات الأولوية.",
  },
  yield: {
    fr: "Le cédez-le-passage vous oblige à laisser passer les véhicules circulant sur la route prioritaire.",
    ar: "إشارة التنازل عن الأولوية تُلزمك بترك المرور للسيارات التي تسير على الطريق ذات الأولوية.",
  },
  priority: {
    fr: "Vous circulez sur la route à caractère prioritaire : les usagers venant des voies adjacentes doivent vous céder le passage.",
    ar: "أنت تسير على الطريق ذات الأولوية: على القادمين من الطرق الفرعية أن يتنازلوا لك.",
  },
  green: {
    fr: "Feu vert : vous pouvez passer, après avoir vérifié que l'intersection est bien dégagée.",
    ar: "الضوء الأخضر: يمكنك المرور بعد التأكد من أن التقاطع خالٍ.",
  },
  red: {
    fr: "Feu rouge : arrêt obligatoire avant la ligne, même si la voie paraît libre.",
    ar: "الضوء الأحمر: التوقف إلزامي قبل الخط حتى لو بدا الطريق خالياً.",
  },
  agent: {
    fr: "Les ordres de l'agent de la circulation priment sur les feux et sur les panneaux.",
    ar: "أوامر شرطي المرور تسمو على الأضواء واللوحات.",
  },
  ped: {
    fr: "Le piéton engagé, ou qui manifeste l'intention de traverser, a la priorité.",
    ar: "للراجل الذي بدأ العبور أو يبدي نية العبور الأولوية.",
  },
  narrow: {
    fr: "Dans un passage rétréci, la priorité indiquée par le panneau doit être respectée : ici, on laisse passer l'autre véhicule.",
    ar: "في الممر الضيق تُحترم الأولوية التي تحددها اللوحة: هنا نترك المرور للسيارة الأخرى.",
  },
  overtake: {
    fr: "Le dépassement exige une visibilité suffisante, une ligne discontinue et l'absence de véhicule venant en face.",
    ar: "التجاوز يتطلب رؤية كافية وخطاً متقطعاً وخلوّ الاتجاه المعاكس من السيارات.",
  },
  dist: {
    fr: "La distance de sécurité dépend de la vitesse, de l'adhérence et du temps de réaction du conducteur.",
    ar: "مسافة الأمان تتوقف على السرعة وتماسك الطريق وزمن رد الفعل.",
  },
  check: {
    fr: "Avant d'agir, on contrôle rétroviseurs et angle mort, on respecte sa voie et on adapte son allure.",
    ar: "قبل التصرف نتحقق من المرايا والزاوية الميتة ونحترم مسارنا ونكيّف سرعتنا.",
  },
};

/** 8 pictures per test, in the order printed on the page. */
export const BOOK_SITUATIONS: BookSituation[][] = [
  // TEST 1
  [
    { correct: "ring", wrong: ["you", "both"], rule: "rb" },
    { correct: "you", wrong: ["right", "fastest"], rule: "stop" },
    { correct: "right", wrong: ["you", "both"], rule: "rightX" },
    { correct: "ped", wrong: ["you", "fastest"], rule: "ped" },
    { correct: "right", wrong: ["you", "fastest"], rule: "rightX" },
    { correct: "you", wrong: ["right", "biggest"], rule: "green" },
    { correct: "right", wrong: ["you", "both"], rule: "rightX" },
    { correct: "distSec", wrong: ["color", "passengers"], rule: "dist" },
  ],
  // TEST 2
  [
    { correct: "ring", wrong: ["you", "both"], rule: "rb" },
    { correct: "ring", wrong: ["you", "fastest"], rule: "rb" },
    { correct: "you", wrong: ["left", "right"], rule: "priority" },
    { correct: "you", wrong: ["right", "both"], rule: "yield" },
    { correct: "right", wrong: ["you", "both"], rule: "yield" },
    { correct: "right", wrong: ["you", "fastest"], rule: "priority" },
    { correct: "you", wrong: ["right", "biggest"], rule: "green" },
    { correct: "lane", wrong: ["fastest", "both"], rule: "overtake" },
  ],
  // TEST 3
  [
    { correct: "ring", wrong: ["you", "both"], rule: "rb" },
    { correct: "priority", wrong: ["you", "both"], rule: "stop" },
    { correct: "right", wrong: ["you", "fastest"], rule: "rightX" },
    { correct: "right", wrong: ["you", "both"], rule: "rightX" },
    { correct: "right", wrong: ["you", "both"], rule: "rightX" },
    { correct: "you", wrong: ["ring", "fastest"], rule: "rb" },
    { correct: "priority", wrong: ["you", "both"], rule: "red" },
    { correct: "ring", wrong: ["you", "both"], rule: "rb" },
  ],
  // TEST 4
  [
    { correct: "ring", wrong: ["you", "both"], rule: "rb" },
    { correct: "right", wrong: ["you", "both"], rule: "rightX" },
    { correct: "you", wrong: ["opposite", "both"], rule: "priority" },
    { correct: "you", wrong: ["right", "biggest"], rule: "green" },
    { correct: "priority", wrong: ["you", "both"], rule: "stop" },
    { correct: "ring", wrong: ["you", "fastest"], rule: "rb" },
    { correct: "distSec", wrong: ["color", "passengers"], rule: "dist" },
    { correct: "ring", wrong: ["you", "both"], rule: "rb" },
  ],
  // TEST 5
  [
    { correct: "you", wrong: ["right", "biggest"], rule: "green" },
    { correct: "slow", wrong: ["fastest", "both"], rule: "narrow" },
    { correct: "right", wrong: ["you", "both"], rule: "rightX" },
    { correct: "priority", wrong: ["you", "both"], rule: "yield" },
    { correct: "right", wrong: ["you", "fastest"], rule: "green" },
    { correct: "ring", wrong: ["you", "both"], rule: "rb" },
    { correct: "wait", wrong: ["you", "fastest"], rule: "yield" },
    { correct: "lane", wrong: ["you", "fastest"], rule: "overtake" },
  ],
  // TEST 6
  [
    { correct: "cyclist", wrong: ["you", "fastest"], rule: "ped" },
    { correct: "lane", wrong: ["fastest", "both"], rule: "check" },
    { correct: "you", wrong: ["opposite", "both"], rule: "priority" },
    { correct: "wait", wrong: ["you", "fastest"], rule: "overtake" },
    { correct: "slow", wrong: ["you", "fastest"], rule: "yield" },
    { correct: "lane", wrong: ["you", "fastest"], rule: "check" },
    { correct: "agent", wrong: ["you", "fastest"], rule: "agent" },
    { correct: "priority", wrong: ["you", "both"], rule: "stop" },
  ],
  // TEST 7
  [
    { correct: "right", wrong: ["you", "both"], rule: "rightX" },
    { correct: "you", wrong: ["right", "both"], rule: "yield" },
    { correct: "slow", wrong: ["you", "fastest"], rule: "green" },
    { correct: "you", wrong: ["front", "fastest"], rule: "overtake" },
    { correct: "right", wrong: ["you", "both"], rule: "rightX" },
    { correct: "slow", wrong: ["you", "fastest"], rule: "narrow" },
    { correct: "you", wrong: ["opposite", "both"], rule: "yield" },
    { correct: "priority", wrong: ["you", "both"], rule: "narrow" },
  ],
  // TEST 8
  [
    { correct: "ring", wrong: ["you", "both"], rule: "rb" },
    { correct: "priority", wrong: ["you", "both"], rule: "stop" },
    { correct: "you", wrong: ["opposite", "both"], rule: "priority" },
    { correct: "priority", wrong: ["you", "both"], rule: "red" },
    { correct: "lane", wrong: ["you", "fastest"], rule: "overtake" },
    { correct: "priority", wrong: ["you", "both"], rule: "stop" },
    { correct: "priority", wrong: ["you", "both"], rule: "stop" },
    { correct: "priority", wrong: ["you", "both"], rule: "stop" },
  ],
  // TEST 9
  [
    { correct: "slow", wrong: ["you", "fastest"], rule: "narrow" },
    { correct: "ring", wrong: ["you", "both"], rule: "rb" },
    { correct: "right", wrong: ["you", "both"], rule: "rightX" },
    { correct: "you", wrong: ["right", "both"], rule: "yield" },
    { correct: "you", wrong: ["right", "biggest"], rule: "green" },
    { correct: "you", wrong: ["left", "biggest"], rule: "green" },
    { correct: "agent", wrong: ["you", "fastest"], rule: "agent" },
    { correct: "agent", wrong: ["you", "fastest"], rule: "agent" },
  ],
  // TEST 10
  [
    { correct: "ring", wrong: ["you", "both"], rule: "rb" },
    { correct: "right", wrong: ["you", "both"], rule: "rightX" },
    { correct: "you", wrong: ["opposite", "both"], rule: "priority" },
    { correct: "you", wrong: ["right", "biggest"], rule: "green" },
    { correct: "distSec", wrong: ["color", "passengers"], rule: "dist" },
    { correct: "priority", wrong: ["you", "both"], rule: "yield" },
    { correct: "you", wrong: ["front", "fastest"], rule: "overtake" },
    { correct: "lane", wrong: ["you", "fastest"], rule: "check" },
  ],
  // TEST 11
  [
    { correct: "you", wrong: ["left", "right"], rule: "priority" },
    { correct: "you", wrong: ["right", "both"], rule: "yield" },
    { correct: "you", wrong: ["left", "biggest"], rule: "green" },
    { correct: "slow", wrong: ["front", "fastest"], rule: "overtake" },
    { correct: "right", wrong: ["you", "both"], rule: "rightX" },
    { correct: "priority", wrong: ["you", "both"], rule: "narrow" },
    { correct: "you", wrong: ["opposite", "both"], rule: "yield" },
    { correct: "priority", wrong: ["you", "both"], rule: "narrow" },
  ],
  // TEST 12
  [
    { correct: "ring", wrong: ["you", "both"], rule: "rb" },
    { correct: "priority", wrong: ["you", "both"], rule: "stop" },
    { correct: "you", wrong: ["opposite", "both"], rule: "priority" },
    { correct: "you", wrong: ["right", "biggest"], rule: "green" },
    { correct: "lane", wrong: ["you", "fastest"], rule: "check" },
    { correct: "priority", wrong: ["you", "both"], rule: "stop" },
    { correct: "priority", wrong: ["you", "both"], rule: "stop" },
    { correct: "priority", wrong: ["you", "both"], rule: "stop" },
  ],
  // TEST 13
  [
    { correct: "slow", wrong: ["you", "fastest"], rule: "narrow" },
    { correct: "ring", wrong: ["you", "both"], rule: "rb" },
    { correct: "right", wrong: ["you", "both"], rule: "rightX" },
    { correct: "you", wrong: ["right", "both"], rule: "yield" },
    { correct: "you", wrong: ["right", "biggest"], rule: "green" },
    { correct: "you", wrong: ["left", "biggest"], rule: "green" },
    { correct: "agent", wrong: ["you", "fastest"], rule: "agent" },
    { correct: "agent", wrong: ["you", "fastest"], rule: "agent" },
  ],
  // TEST 14
  [
    { correct: "ring", wrong: ["you", "both"], rule: "rb" },
    { correct: "right", wrong: ["you", "both"], rule: "rightX" },
    { correct: "you", wrong: ["opposite", "both"], rule: "priority" },
    { correct: "you", wrong: ["right", "biggest"], rule: "green" },
    { correct: "priority", wrong: ["you", "both"], rule: "stop" },
    { correct: "lane", wrong: ["you", "fastest"], rule: "check" },
    { correct: "distSec", wrong: ["color", "passengers"], rule: "dist" },
    { correct: "ring", wrong: ["you", "both"], rule: "rb" },
  ],
  // TEST 15
  [
    { correct: "you", wrong: ["right", "biggest"], rule: "green" },
    { correct: "slow", wrong: ["you", "fastest"], rule: "narrow" },
    { correct: "right", wrong: ["you", "both"], rule: "rightX" },
    { correct: "priority", wrong: ["you", "both"], rule: "yield" },
    { correct: "right", wrong: ["you", "fastest"], rule: "green" },
    { correct: "ring", wrong: ["you", "both"], rule: "rb" },
    { correct: "wait", wrong: ["you", "fastest"], rule: "yield" },
    { correct: "lane", wrong: ["you", "fastest"], rule: "overtake" },
  ],
  // TEST 16
  [
    { correct: "cyclist", wrong: ["you", "fastest"], rule: "ped" },
    { correct: "lane", wrong: ["fastest", "both"], rule: "check" },
    { correct: "you", wrong: ["opposite", "both"], rule: "priority" },
    { correct: "wait", wrong: ["you", "fastest"], rule: "overtake" },
    { correct: "slow", wrong: ["you", "fastest"], rule: "yield" },
    { correct: "lane", wrong: ["you", "fastest"], rule: "check" },
    { correct: "agent", wrong: ["you", "fastest"], rule: "agent" },
    { correct: "priority", wrong: ["you", "both"], rule: "stop" },
  ],
  // TEST 17
  [
    { correct: "you", wrong: ["left", "right"], rule: "priority" },
    { correct: "you", wrong: ["right", "both"], rule: "yield" },
    { correct: "you", wrong: ["left", "biggest"], rule: "green" },
    { correct: "slow", wrong: ["front", "fastest"], rule: "overtake" },
    { correct: "right", wrong: ["you", "both"], rule: "rightX" },
    { correct: "priority", wrong: ["you", "both"], rule: "narrow" },
    { correct: "you", wrong: ["opposite", "both"], rule: "yield" },
    { correct: "priority", wrong: ["you", "both"], rule: "narrow" },
  ],
  // TEST 18
  [
    { correct: "ring", wrong: ["you", "both"], rule: "rb" },
    { correct: "priority", wrong: ["you", "both"], rule: "stop" },
    { correct: "you", wrong: ["opposite", "both"], rule: "priority" },
    { correct: "you", wrong: ["right", "biggest"], rule: "green" },
    { correct: "lane", wrong: ["you", "fastest"], rule: "check" },
    { correct: "priority", wrong: ["you", "both"], rule: "stop" },
    { correct: "priority", wrong: ["you", "both"], rule: "stop" },
    { correct: "priority", wrong: ["you", "both"], rule: "stop" },
  ],
  // TEST 19
  [
    { correct: "slow", wrong: ["you", "fastest"], rule: "narrow" },
    { correct: "ring", wrong: ["you", "both"], rule: "rb" },
    { correct: "right", wrong: ["you", "both"], rule: "rightX" },
    { correct: "you", wrong: ["right", "both"], rule: "yield" },
    { correct: "you", wrong: ["right", "biggest"], rule: "green" },
    { correct: "you", wrong: ["left", "biggest"], rule: "green" },
    { correct: "agent", wrong: ["you", "fastest"], rule: "agent" },
    { correct: "agent", wrong: ["you", "fastest"], rule: "agent" },
  ],
  // TEST 20
  [
    { correct: "ring", wrong: ["you", "both"], rule: "rb" },
    { correct: "right", wrong: ["you", "both"], rule: "rightX" },
    { correct: "you", wrong: ["opposite", "both"], rule: "priority" },
    { correct: "you", wrong: ["right", "biggest"], rule: "green" },
    { correct: "distSec", wrong: ["color", "passengers"], rule: "dist" },
    { correct: "priority", wrong: ["you", "both"], rule: "yield" },
    { correct: "you", wrong: ["front", "fastest"], rule: "overtake" },
    { correct: "lane", wrong: ["you", "fastest"], rule: "check" },
  ],
];

export function situationImage(testNumber: number, position: number): string {
  return `/exams/test-${String(testNumber).padStart(2, "0")}-${position + 1}.jpg`;
}
