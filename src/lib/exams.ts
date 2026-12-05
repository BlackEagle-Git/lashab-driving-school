// Exam preparation: the 20 book tests, one interactive quiz each.
// Every test follows the printed page in /tests: 16 panel-identification
// questions in the page order, then the 8 "Ordre de passage" situations.
// Answer options and their order are generated deterministically, so a test
// always looks the same between visits.

import { signs, type Sign } from "./signs";
import { scenarios, type Scenario } from "./scenarios";
import { BOOK_TESTS } from "./examBook";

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

export type PriorityQuestion = {
  kind: "priority";
  id: string;
  scenario: Scenario;
  options: ExamOption[];
  answer: number;
};

export type ExamQuestion = PanelQuestion | PriorityQuestion;

export type ExamTest = {
  id: string;
  number: number;
  title: string;
  titleAr: string;
  questions: ExamQuestion[];
};

export type ExamResult = { best: number; last: number; attempts: number; updatedAt: string };

const signById = new Map(signs.map(sign => [sign.id, sign]));
const scenarioById = new Map(scenarios.map(scenario => [scenario.id, scenario]));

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

function priorityQuestion(scenario: Scenario, testNumber: number, position: number): PriorityQuestion {
  const count = scenario.choices.length;
  const shift = (testNumber + position * 3) % count;
  const order = Array.from({ length: count }, (_, i) => (i + shift) % count);
  return {
    kind: "priority",
    id: scenario.id,
    scenario,
    options: order.map((index, slot) => ({
      key: `${scenario.id}-${slot}`,
      fr: scenario.choices[index].fr,
      ar: scenario.choices[index].ar,
    })),
    answer: order.indexOf(scenario.answer),
  };
}

function prioritise(ids: string[], testNumber: number): Scenario[] {
  const picked: Scenario[] = [];
  const used = new Set<string>();
  for (const id of ids) {
    const scenario = scenarioById.get(id);
    if (scenario && !used.has(scenario.id)) {
      used.add(scenario.id);
      picked.push(scenario);
    }
  }
  if (picked.length < PRIORITY_QUESTIONS) {
    const fallback = shuffled(scenarios.filter(s => s.level === 6 && !used.has(s.id)), testNumber * 71);
    picked.push(...fallback.slice(0, PRIORITY_QUESTIONS - picked.length));
  }
  return picked.slice(0, PRIORITY_QUESTIONS);
}

function buildTest(number: number): ExamTest {
  const book = BOOK_TESTS[number - 1];

  const panels: ExamQuestion[] = resolvePanels(book.panels, number).map((sign, position) => ({
    kind: "panel",
    id: `t${number}-p${position}`,
    sign,
    ...panelOptions(sign, number, position),
  }));

  const priorities: ExamQuestion[] = prioritise(book.scenarios, number).map((scenario, position) =>
    priorityQuestion(scenario, number, position),
  );

  return {
    id: `test-${number}`,
    number,
    title: `Test ${String(number).padStart(2, "0")}`,
    titleAr: `الاختبار ${String(number).padStart(2, "0")}`,
    questions: [...panels, ...priorities],
  };
}

export const examTests: ExamTest[] = Array.from({ length: TEST_COUNT }, (_, i) => buildTest(i + 1));

export function passMark(): number {
  return PASS_SCORE;
}
