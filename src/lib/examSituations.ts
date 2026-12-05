// The 8 situations printed at the bottom of each book test page.
// Each test shows its own picture, cropped from the page (/public/exams), and
// asks the question printed with it. Every situation names the vehicle that
// actually appears on the drawing (colour and position), so the four options
// match the picture instead of describing "a car" in the abstract.

export type Bilingual = { fr: string; ar: string };

/** What the picture asks. */
export type SitAsk =
  | "first" // who goes first
  | "stopFirst" // who has to stop first
  | "ped" // pedestrian crossing
  | "agent" // traffic officer
  | "dist" // safety distance
  | "overtake" // may I overtake
  | "action"; // what should you do at the sign

export type BookSituation = {
  ask: SitAsk;
  /** vehicle that goes / stops first, for "first" and "stopFirst" */
  lead?: string;
  /** answer key for "action", "ped", "agent", "dist" and "overtake" */
  answer?: string;
  /** explanation key in SIT_RULES */
  rule: string;
};

const CAR = (fr: string, ar: string, colour: string): Bilingual => ({ fr, ar });

export const SIT_VEHICLES: Record<string, Bilingual> = {
  orange: CAR("La voiture orange", "السيارة البرتقالية", "orange"),
  red: CAR("La voiture rouge", "السيارة الحمراء", "red"),
  blue: CAR("La voiture bleue", "السيارة الزرقاء", "blue"),
  green: CAR("La voiture verte", "السيارة الخضراء", "green"),
  white: CAR("La voiture blanche", "السيارة البيضاء", "white"),
  pink: CAR("La voiture rose", "السيارة الوردية", "pink"),
  yellow: CAR("L'autre voiture jaune", "السيارة الصفراء الأخرى", "yellow"),
  grey: CAR("La voiture grise", "السيارة الرمادية", "grey"),
  blueBus: CAR("Le bus bleu", "الحافلة الزرقاء", "blue"),
  coach: CAR("Le car", "الحافلة الكبيرة", "white"),
  truck: CAR("Le camion", "الشاحنة", "yellow"),
  moto: CAR("Le motocycliste", "سائق الدراجة النارية", "blue"),
};

export const SIT_ANSWERS: Record<string, Bilingual> = {
  you: { fr: "Vous", ar: "أنت" },
  both: { fr: "Les deux en même temps", ar: "كلاهما في الوقت نفسه" },
  none: { fr: "Personne, le carrefour est bloqué", ar: "لا أحد، التقاطع مسدود" },
  opposite: { fr: "La voiture venant en sens inverse", ar: "السيارة القادمة من الاتجاه المعاكس" },
  ped: { fr: "Le piéton", ar: "الراجل" },
  cyclist: { fr: "Le cycliste", ar: "الدراج" },
  agent: { fr: "Les véhicules que l'agent désigne", ar: "السيارات التي يشير إليها الشرطي" },
  giveWay: { fr: "Je ralentis et je cède le passage", ar: "أخفف السرعة وأتنازل عن الأولوية" },
  stopFull: { fr: "Je m'arrête complètement avant de repartir", ar: "أتوقف تماماً قبل الانطلاق" },
  passCheck: { fr: "Je passe après avoir vérifié que l'intersection est libre", ar: "أمر بعد التأكد من خلو التقاطع" },
  refuse: { fr: "Je ne dépasse pas, la visibilité est insuffisante", ar: "لا أتجاوز، الرؤية غير كافية" },
  overtakeNow: { fr: "Je dépasse tout de suite", ar: "أتجاوز حالاً" },
  honkFirst: { fr: "Je klaxonne et je passe", ar: "أستعمل المنبه وأمر" },
  distSec: { fr: "De la vitesse et de l'état de la chaussée", ar: "من السرعة وحالة الطريق" },
  color: { fr: "De la couleur du véhicule", ar: "من لون السيارة" },
  passengers: { fr: "Du nombre de passagers", ar: "من عدد الركاب" },
  pub: { fr: "De la marque du véhicule", ar: "من صنف السيارة" },
};

export const SIT_RULES: Record<string, Bilingual> = {
  rb: {
    fr: "À l'entrée d'un carrefour à sens giratoire, vous cédez le passage aux véhicules déjà engagés sur l'anneau : celui qui y circule passe avant vous.",
    ar: "عند مدخل دوار، تتنازل عن الأولوية للسيارات الموجودة أصلاً في المدار: من يسير فيه يمر قبلك.",
  },
  rightX: {
    fr: "Sans autre signalisation, la priorité à droite s'applique : le véhicule qui arrive sur votre droite passe en premier.",
    ar: "في غياب إشارة أخرى، تُطبَّق أولوية اليمين: السيارة القادمة من يمينك تمر أولاً.",
  },
  stop: {
    fr: "Le STOP impose l'arrêt complet : le véhicule qui le rencontre laisse passer ceux de la route prioritaire, puis repart quand la voie est libre.",
    ar: "لوحة STOP تفرض التوقف التام: من يواجهها يترك المرور لمن على الطريق ذات الأولوية ثم ينطلق عند خلو الطريق.",
  },
  yield: {
    fr: "Le cédez-le-passage oblige à laisser passer les véhicules circulant sur la route prioritaire.",
    ar: "إشارة التنازل عن الأولوية تُلزم بترك المرور للسيارات التي تسير على الطريق ذات الأولوية.",
  },
  priority: {
    fr: "Vous circulez sur la route à caractère prioritaire : les usagers venant des voies adjacentes doivent vous céder le passage.",
    ar: "أنت تسير على الطريق ذات الأولوية: على القادمين من الطرق الفرعية أن يتنازلوا لك.",
  },
  priorityEnd: {
    fr: "Le panneau annonce la fin de la route prioritaire : à partir de là, c'est la priorité à droite qui s'applique.",
    ar: "اللوحة تعلن نهاية الطريق ذات الأولوية: بعدها تُطبَّق أولوية اليمين.",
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
    fr: "Les ordres de l'agent de la circulation priment sur les feux et sur les panneaux : ici, il bloque votre file, vous devez vous arrêter.",
    ar: "أوامر شرطي المرور تسمو على الأضواء واللوحات: هنا يوقف مسارك، فعليك التوقف.",
  },
  ped: {
    fr: "Le piéton engagé, ou qui manifeste l'intention de traverser, a la priorité absolue, même si votre feu est vert.",
    ar: "للراجل الذي بدأ العبور أو يبدي نية العبور الأولوية المطلقة، حتى لو كان ضوءك أخضر.",
  },
  overtake: {
    fr: "Ici le dépassement est interdit : véhicule déjà sur la voie de gauche, virage sans visibilité ou ligne continue.",
    ar: "التجاوز ممنوع هنا: سيارة موجودة في المسار الأيسر أو منعطف بدون رؤية أو خط متصل.",
  },
  dist: {
    fr: "La distance de sécurité dépend de la vitesse, de l'adhérence et du temps de réaction du conducteur : elle augmente avec la vitesse et sur chaussée mouillée.",
    ar: "مسافة الأمان تتوقف على السرعة وتماسك الطريق وزمن رد الفعل، وتزيد مع السرعة وعلى طريق مبلل.",
  },
};

/** 8 pictures per test, in the order printed on the page. */
export const BOOK_SITUATIONS: BookSituation[][] = [
  // TEST 1
  [
    { ask: "first", lead: "orange", rule: "rb" },
    { ask: "stopFirst", lead: "orange", rule: "stop" },
    { ask: "first", lead: "orange", rule: "rightX" },
    { ask: "ped", answer: "ped", rule: "ped" },
    { ask: "first", lead: "orange", rule: "rightX" },
    { ask: "first", lead: "you", rule: "green" },
    { ask: "first", lead: "red", rule: "rightX" },
    { ask: "overtake", answer: "refuse", rule: "overtake" },
  ],
  // TEST 2
  [
    { ask: "first", lead: "blue", rule: "rb" },
    { ask: "first", lead: "green", rule: "rb" },
    { ask: "first", lead: "you", rule: "priority" },
    { ask: "first", lead: "orange", rule: "yield" },
    { ask: "first", lead: "you", rule: "yield" },
    { ask: "first", lead: "orange", rule: "priority" },
    { ask: "first", lead: "red", rule: "green" },
    { ask: "overtake", answer: "refuse", rule: "overtake" },
  ],
  // TEST 3
  [
    { ask: "first", lead: "orange", rule: "rightX" },
    { ask: "first", lead: "orange", rule: "rightX" },
    { ask: "first", lead: "blue", rule: "yield" },
    { ask: "action", answer: "stopFull", rule: "stop" },
    { ask: "first", lead: "blue", rule: "rightX" },
    { ask: "first", lead: "you", rule: "green" },
    { ask: "first", lead: "red", rule: "yield" },
    { ask: "stopFirst", lead: "orange", rule: "stop" },
  ],
  // TEST 4
  [
    { ask: "first", lead: "orange", rule: "priority" },
    { ask: "first", lead: "red", rule: "green" },
    { ask: "action", answer: "giveWay", rule: "yield" },
    { ask: "first", lead: "orange", rule: "rb" },
    { ask: "first", lead: "you", rule: "yield" },
    { ask: "ped", answer: "ped", rule: "ped" },
    { ask: "first", lead: "green", rule: "green" },
    { ask: "action", answer: "passCheck", rule: "green" },
  ],
  // TEST 5
  [
    { ask: "first", lead: "you", rule: "priority" },
    { ask: "first", lead: "red", rule: "green" },
    { ask: "action", answer: "giveWay", rule: "priorityEnd" },
    { ask: "action", answer: "giveWay", rule: "yield" },
    { ask: "first", lead: "red", rule: "green" },
    { ask: "first", lead: "orange", rule: "rb" },
    { ask: "overtake", answer: "refuse", rule: "overtake" },
    { ask: "agent", answer: "agent", rule: "agent" },
  ],
  // TEST 6
  [
    { ask: "first", lead: "blue", rule: "rightX" },
    { ask: "first", lead: "red", rule: "yield" },
    { ask: "action", answer: "giveWay", rule: "yield" },
    { ask: "first", lead: "you", rule: "green" },
    { ask: "overtake", answer: "refuse", rule: "overtake" },
    { ask: "stopFirst", lead: "you", rule: "stop" },
    { ask: "stopFirst", lead: "blue", rule: "stop" },
    { ask: "stopFirst", lead: "you", rule: "stop" },
  ],
  // TEST 7
  [
    { ask: "first", lead: "red", rule: "yield" },
    { ask: "stopFirst", lead: "blue", rule: "stop" },
    { ask: "first", lead: "red", rule: "rightX" },
    { ask: "first", lead: "white", rule: "green" },
    { ask: "action", answer: "giveWay", rule: "priorityEnd" },
    { ask: "first", lead: "red", rule: "rb" },
    { ask: "agent", answer: "agent", rule: "agent" },
    { ask: "overtake", answer: "refuse", rule: "overtake" },
  ],
  // TEST 8
  [
    { ask: "first", lead: "red", rule: "green" },
    { ask: "first", lead: "blue", rule: "rightX" },
    { ask: "stopFirst", lead: "you", rule: "stop" },
    { ask: "first", lead: "red", rule: "rightX" },
    { ask: "first", lead: "blue", rule: "priority" },
    { ask: "first", lead: "red", rule: "yield" },
    { ask: "stopFirst", lead: "you", rule: "stop" },
    { ask: "overtake", answer: "refuse", rule: "overtake" },
  ],
  // TEST 9
  [
    { ask: "first", lead: "blue", rule: "rb" },
    { ask: "agent", answer: "agent", rule: "agent" },
    { ask: "first", lead: "blue", rule: "priority" },
    { ask: "first", lead: "orange", rule: "rb" },
    { ask: "first", lead: "red", rule: "green" },
    { ask: "first", lead: "you", rule: "green" },
    { ask: "agent", answer: "agent", rule: "agent" },
    { ask: "agent", answer: "agent", rule: "agent" },
  ],
  // TEST 10
  [
    { ask: "first", lead: "orange", rule: "rb" },
    { ask: "first", lead: "red", rule: "rightX" },
    { ask: "first", lead: "you", rule: "priority" },
    { ask: "first", lead: "you", rule: "green" },
    { ask: "dist", answer: "distSec", rule: "dist" },
    { ask: "first", lead: "orange", rule: "yield" },
    { ask: "overtake", answer: "refuse", rule: "overtake" },
    { ask: "action", answer: "passCheck", rule: "green" },
  ],
  // TEST 11
  [
    { ask: "first", lead: "you", rule: "priority" },
    { ask: "first", lead: "you", rule: "yield" },
    { ask: "first", lead: "you", rule: "green" },
    { ask: "overtake", answer: "refuse", rule: "overtake" },
    { ask: "first", lead: "orange", rule: "rightX" },
    { ask: "first", lead: "coach", rule: "yield" },
    { ask: "first", lead: "you", rule: "yield" },
    { ask: "first", lead: "coach", rule: "yield" },
  ],
  // TEST 12
  [
    { ask: "first", lead: "orange", rule: "rb" },
    { ask: "stopFirst", lead: "blue", rule: "stop" },
    { ask: "first", lead: "you", rule: "priority" },
    { ask: "first", lead: "you", rule: "green" },
    { ask: "overtake", answer: "refuse", rule: "overtake" },
    { ask: "stopFirst", lead: "you", rule: "stop" },
    { ask: "stopFirst", lead: "you", rule: "stop" },
    { ask: "stopFirst", lead: "blue", rule: "stop" },
  ],
  // TEST 13
  [
    { ask: "first", lead: "blue", rule: "rightX" },
    { ask: "action", answer: "passCheck", rule: "green" },
    { ask: "first", lead: "blue", rule: "priority" },
    { ask: "first", lead: "red", rule: "yield" },
    { ask: "first", lead: "red", rule: "green" },
    { ask: "first", lead: "blue", rule: "green" },
    { ask: "agent", answer: "agent", rule: "agent" },
    { ask: "agent", answer: "agent", rule: "agent" },
  ],
  // TEST 14
  [
    { ask: "first", lead: "orange", rule: "rb" },
    { ask: "first", lead: "blue", rule: "rightX" },
    { ask: "first", lead: "you", rule: "priority" },
    { ask: "first", lead: "you", rule: "green" },
    { ask: "stopFirst", lead: "you", rule: "stop" },
    { ask: "overtake", answer: "refuse", rule: "overtake" },
    { ask: "dist", answer: "distSec", rule: "dist" },
    { ask: "first", lead: "orange", rule: "rb" },
  ],
  // TEST 15
  [
    { ask: "first", lead: "you", rule: "green" },
    { ask: "first", lead: "coach", rule: "yield" },
    { ask: "first", lead: "blue", rule: "rightX" },
    { ask: "first", lead: "red", rule: "yield" },
    { ask: "first", lead: "red", rule: "green" },
    { ask: "first", lead: "orange", rule: "rb" },
    { ask: "action", answer: "giveWay", rule: "yield" },
    { ask: "overtake", answer: "refuse", rule: "overtake" },
  ],
  // TEST 16
  [
    { ask: "ped", answer: "cyclist", rule: "ped" },
    { ask: "action", answer: "passCheck", rule: "green" },
    { ask: "first", lead: "blue", rule: "priority" },
    { ask: "overtake", answer: "refuse", rule: "overtake" },
    { ask: "action", answer: "giveWay", rule: "yield" },
    { ask: "action", answer: "passCheck", rule: "green" },
    { ask: "agent", answer: "agent", rule: "agent" },
    { ask: "stopFirst", lead: "you", rule: "stop" },
  ],
  // TEST 17
  [
    { ask: "first", lead: "you", rule: "priority" },
    { ask: "first", lead: "red", rule: "yield" },
    { ask: "first", lead: "moto", rule: "green" },
    { ask: "first", lead: "blueBus", rule: "green" },
    { ask: "action", answer: "giveWay", rule: "priorityEnd" },
    { ask: "first", lead: "red", rule: "rb" },
    { ask: "agent", answer: "agent", rule: "agent" },
    { ask: "overtake", answer: "refuse", rule: "overtake" },
  ],
  // TEST 18
  [
    { ask: "first", lead: "orange", rule: "rb" },
    { ask: "stopFirst", lead: "blue", rule: "stop" },
    { ask: "first", lead: "you", rule: "priority" },
    { ask: "first", lead: "you", rule: "green" },
    { ask: "overtake", answer: "refuse", rule: "overtake" },
    { ask: "stopFirst", lead: "you", rule: "stop" },
    { ask: "stopFirst", lead: "you", rule: "stop" },
    { ask: "stopFirst", lead: "you", rule: "stop" },
  ],
  // TEST 19
  [
    { ask: "first", lead: "blue", rule: "rightX" },
    { ask: "action", answer: "passCheck", rule: "green" },
    { ask: "first", lead: "blue", rule: "priority" },
    { ask: "first", lead: "red", rule: "yield" },
    { ask: "first", lead: "red", rule: "green" },
    { ask: "first", lead: "green", rule: "green" },
    { ask: "agent", answer: "agent", rule: "agent" },
    { ask: "agent", answer: "agent", rule: "agent" },
  ],
  // TEST 20
  [
    { ask: "first", lead: "orange", rule: "rb" },
    { ask: "first", lead: "blue", rule: "rightX" },
    { ask: "first", lead: "you", rule: "priority" },
    { ask: "first", lead: "you", rule: "green" },
    { ask: "dist", answer: "distSec", rule: "dist" },
    { ask: "first", lead: "red", rule: "yield" },
    { ask: "overtake", answer: "refuse", rule: "overtake" },
    { ask: "action", answer: "passCheck", rule: "green" },
  ],
];

export const SIT_PROMPTS: Record<SitAsk, Bilingual> = {
  first: { fr: "Qui passe en premier ?", ar: "من يمر أولاً؟" },
  stopFirst: { fr: "Qui doit s'arrêter le premier ?", ar: "من يجب أن يتوقف أولاً؟" },
  ped: { fr: "Qui a la priorité sur ce passage ?", ar: "من له الأولوية في هذا الممر؟" },
  agent: { fr: "Que faites-vous devant l'agent ?", ar: "ماذا تفعل أمام الشرطي؟" },
  dist: { fr: "De quoi dépend la distance de sécurité ?", ar: "على ماذا تتوقف مسافة الأمان؟" },
  overtake: { fr: "Pouvez-vous dépasser ?", ar: "هل يمكنك التجاوز؟" },
  action: { fr: "Que devez-vous faire ?", ar: "ماذا يجب أن تفعل؟" },
};

/** Builds the three options of a situation, in the printed order. */
export function situationOptions(situation: BookSituation): { keys: string[]; answer: number } {
  if (situation.ask === "first" || situation.ask === "stopFirst") {
    const keys = [situation.lead ?? "you", "you", "both"];
    return { keys, answer: 0 };
  }
  if (situation.ask === "overtake") {
    return { keys: [situation.answer ?? "refuse", "overtakeNow", "honkFirst"], answer: 0 };
  }
  if (situation.ask === "dist") {
    return { keys: [situation.answer ?? "distSec", "color", "passengers"], answer: 0 };
  }
  if (situation.ask === "agent") {
    return { keys: [situation.answer ?? "agent", "you", "both"], answer: 0 };
  }
  return { keys: [situation.answer ?? "passCheck", "you", "both"], answer: 0 };
}

/** A "first" situation with the same answer twice is meaningless; guard it. */
export function situationAnswerKeys(situation: BookSituation): string[] {
  const { keys } = situationOptions(situation);
  if (keys[0] === keys[1]) return [keys[0], keys[2], "opposite"];
  return keys;
}

export function situationImage(testNumber: number, position: number): string {
  return `/exams/test-${String(testNumber).padStart(2, "0")}-${position + 1}.jpg`;
}
