// Exam preparation: the 20 book tests, one interactive quiz each.
// Every test follows the printed page in /tests: 16 panel-identification
// questions in the page order, then the 8 situations printed at the bottom of
// that same page, shown with their own picture.

import { signs, type Sign } from "./signs";
import { BOOK_TESTS } from "./examBook";
import { BOOK_SITUATIONS, SIT_ANSWERS, SIT_RULES, situationImage, type Bilingual } from "./examSituations";

export const PANEL_QUESTIONS = 16;
export const PRIORITY_QUESTIONS = 8;
export const QUESTIONS_PER_TEST = PANEL_QUESTIONS + PRIORITY_QUESTIONS;
export const TEST_COUNT = BOOK_TESTS.length;
/** Passing mark used by the code exam: 20 correct answers out of 24. */
export const PASS_SCORE = 20;

export type ExamOption = { key: string; fr: string; ar: string };

export type PanelQuestion = {
  kind: "panel";
  id: string;
  sign: Sign;
  options: ExamOption[];
  answer: number;
};

export type SituationQuestion = {
  kind: "situation";
  id: string;
  image: string;
  prompt: Bilingual;
  options: ExamOption[];
  answer: number;
  explanation: Bilingual;
};

export type PriorityQuestion = SituationQuestion;

export type ExamQuestion = PanelQuestion | SituationQuestion;

export type ExamTest = {
  id: string;
  number: number;
  title: string;
  titleAr: string;
  questions: ExamQuestion[];
};

export type ExamResult = { best: number; last: number; attempts: number; updatedAt: string };

const signById = new Map(signs.map(sign => [sign.id, sign]));

const FIRST: Bilingual = { fr: "Qui passe en premier ?", ar: "من يمر أولاً؟" };
const WHAT: Bilingual = { fr: "Que devez-vous faire ?", ar: "ماذا يجب أن تفعل؟" };
const ACTIONS = new Set(["slow", "wait", "giveWay", "lane", "distSec"]);

/** Small deterministic PRNG (mulberry32) so options stay stable per test. */
function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffled<T>(items: T[], seed: number): T[] {
  const out = items.slice();
  const random = rng(seed);
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/**
 * Resolves the printed panel ids to catalogue signs. Pages repeat a panel here
 * and there (the book prints two different signs that share one catalogue
 * artwork); a repeat is replaced by another unused sign of the same family so a
 * test never asks the same panel twice.
 */
function resolvePanels(ids: string[], testNumber: number): Sign[] {
  const used = new Set<string>();
  const picked: Sign[] = [];

  for (const id of ids) {
    const sign = signById.get(id);
    if (!sign) continue;
    if (!used.has(sign.id)) {
      used.add(sign.id);
      picked.push(sign);
      continue;
    }
    const alternatives = signs.filter(candidate => candidate.category === sign.category && !used.has(candidate.id));
    const replacement = alternatives[(testNumber * 13 + picked.length) % alternatives.length];
    if (replacement) {
      used.add(replacement.id);
      picked.push(replacement);
    }
  }

  if (picked.length < PANEL_QUESTIONS) {
    const missing = shuffled(signs.filter(sign => !used.has(sign.id)), testNumber * 31);
    picked.push(...missing.slice(0, PANEL_QUESTIONS - picked.length));
  }
  return picked.slice(0, PANEL_QUESTIONS);
}

function panelOptions(sign: Sign, testNumber: number, position: number): { options: ExamOption[]; answer: number } {
  const family = signs.filter(candidate => candidate.category === sign.category && candidate.id !== sign.id);
  const pool = shuffled(
    family.length >= 3 ? family : signs.filter(candidate => candidate.id !== sign.id),
    testNumber * 53 + position * 29,
  );
  const distractors = pool.slice(0, 3);
  const answer = (testNumber + position) % 4;
  const options: ExamOption[] = [];
  let next = 0;
  for (let slot = 0; slot < 4; slot++) {
    const option = slot === answer ? sign : distractors[next++];
    options.push({ key: option.id, fr: option.fr, ar: option.ar });
  }
  return { options, answer };
}

function situationQuestion(testNumber: number, position: number): SituationQuestion {
  const spec = BOOK_SITUATIONS[testNumber - 1][position];
  const keys = [spec.correct, spec.wrong[0], spec.wrong[1]];
  const shift = (testNumber + position) % keys.length;
  const order = [0, 1, 2].map(i => (i + shift) % keys.length);
  const options = order.map((index, slot) => {
    const answer = SIT_ANSWERS[keys[index]];
    return { key: `${testNumber}-${position}-${slot}`, fr: answer.fr, ar: answer.ar };
  });
  return {
    kind: "situation",
    id: `t${testNumber}-s${position}`,
    image: situationImage(testNumber, position),
    prompt: ACTIONS.has(spec.correct) ? WHAT : FIRST,
    options,
    answer: order.indexOf(0),
    explanation: SIT_RULES[spec.rule],
  };
}

function buildTest(number: number): ExamTest {
  const book = BOOK_TESTS[number - 1];

  const panels: ExamQuestion[] = resolvePanels(book.panels, number).map((sign, position) => ({
    kind: "panel",
    id: `t${number}-p${position}`,
    sign,
    ...panelOptions(sign, number, position),
  }));

  const situations: ExamQuestion[] = Array.from({ length: PRIORITY_QUESTIONS }, (_, position) =>
    situationQuestion(number, position),
  );

  return {
    id: `test-${number}`,
    number,
    title: `Test ${String(number).padStart(2, "0")}`,
    titleAr: `الاختبار ${String(number).padStart(2, "0")}`,
    questions: [...panels, ...situations],
  };
}

export const examTests: ExamTest[] = Array.from({ length: TEST_COUNT }, (_, i) => buildTest(i + 1));

export function passMark(): number {
  return PASS_SCORE;
}
