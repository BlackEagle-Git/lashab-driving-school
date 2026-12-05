// Exam preparation: 20 official-style tests.
// Each test mirrors the training book: 16 panel-identification questions
// followed by 8 priority (right-of-way) scenarios, 24 questions in total.
// Everything is generated deterministically so a given test always holds the
// same questions and the same answer order between visits.

import { signs, type Category, type Sign } from "./signs";
import { scenarios, type Scenario } from "./scenarios";

export const TEST_COUNT = 20;
export const PANEL_QUESTIONS = 16;
export const PRIORITY_QUESTIONS = 8;
export const QUESTIONS_PER_TEST = PANEL_QUESTIONS + PRIORITY_QUESTIONS;
/** Passing mark used by the Algerian code exam: 20 correct answers out of 24. */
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

/** Small deterministic PRNG (mulberry32) so tests are stable across reloads. */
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

// Family balance of a real test: mostly danger and prohibition signs, a few
// obligations and priorities, one indication and one end-of-restriction sign.
const CATEGORY_PLAN: { category: Category; count: number }[] = [
  { category: "danger", count: 5 },
  { category: "interdit", count: 4 },
  { category: "obligation", count: 3 },
  { category: "priorite", count: 2 },
  { category: "indication", count: 1 },
  { category: "fin", count: 1 },
];

const priorityPool = scenarios.filter(s => s.level === 6);

function pickSigns(testNumber: number): Sign[] {
  const picked: Sign[] = [];
  const used = new Set<string>();
  CATEGORY_PLAN.forEach((step, index) => {
    const pool = shuffled(
      signs.filter(s => s.category === step.category && !used.has(s.id)),
      testNumber * 977 + index * 131,
    );
    for (const sign of pool.slice(0, step.count)) {
      picked.push(sign);
      used.add(sign.id);
    }
  });
  return picked;
}

function panelOptions(sign: Sign, testNumber: number, position: number): { options: ExamOption[]; answer: number } {
  const family = signs.filter(s => s.category === sign.category && s.id !== sign.id);
  const pool = shuffled(
    family.length >= 3 ? family : signs.filter(s => s.id !== sign.id),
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
  const options = order.map((index, slot) => ({
    key: `${scenario.id}-${slot}`,
    fr: scenario.choices[index].fr,
    ar: scenario.choices[index].ar,
  }));
  return {
    kind: "priority",
    id: scenario.id,
    scenario,
    options,
    answer: order.indexOf(scenario.answer),
  };
}

function buildTest(number: number): ExamTest {
  const panels: ExamQuestion[] = pickSigns(number).map((sign, position) => {
    const { options, answer } = panelOptions(sign, number, position);
    return { kind: "panel", id: `t${number}-p${position}`, sign, options, answer };
  });

  const chosen = shuffled(priorityPool, number * 313).slice(0, PRIORITY_QUESTIONS);
  const priorities: ExamQuestion[] = chosen.map((scenario, position) =>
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

export type ExamResult = { best: number; last: number; attempts: number; updatedAt: string };

export function passMark(): number {
  return PASS_SCORE;
}
