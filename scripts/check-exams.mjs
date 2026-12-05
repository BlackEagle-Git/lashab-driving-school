// Content integrity check for the exam-preparation tests.
// Run with: npm run check:content
//
// Verifies that the 20 book pages are complete (16 panels + 8 situations each),
// that every referenced panel/scenario id exists, that each generated test asks
// 16 distinct panels followed by 8 distinct situations, and that every panel
// artwork is present under /public.

import { existsSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import ts from "typescript";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const outDir = mkdtempSync(join(tmpdir(), "lashab-content-check-"));

const program = ts.createProgram(
  ["src/lib/signs.ts", "src/lib/scenarios.ts", "src/lib/examBook.ts", "src/lib/exams.ts"].map(file => join(root, file)),
  {
    outDir,
    module: ts.ModuleKind.CommonJS,
    target: ts.ScriptTarget.ES2022,
    moduleResolution: ts.ModuleResolutionKind.Node10,
    esModuleInterop: true,
    skipLibCheck: true,
    strict: true,
  },
);
const { diagnostics } = program.emit();
if (diagnostics.length) {
  console.error(ts.formatDiagnosticsWithColorAndContext(diagnostics, {
    getCanonicalFileName: file => file,
    getCurrentDirectory: () => root,
    getNewLine: () => "\n",
  }));
  process.exit(1);
}

const require = createRequire(import.meta.url);
const { examTests, PANEL_QUESTIONS, PRIORITY_QUESTIONS, QUESTIONS_PER_TEST, TEST_COUNT } = require(join(outDir, "exams.js"));
const { BOOK_TESTS } = require(join(outDir, "examBook.js"));
const { BOOK_SITUATIONS, SIT_ANSWERS, SIT_RULES, SIT_VEHICLES, SIT_PROMPTS, situationAnswerKeys } = require(join(outDir, "examSituations.js"));
const { signs } = require(join(outDir, "signs.js"));
const { scenarios } = require(join(outDir, "scenarios.js"));

const problems = [];
const signIds = new Set(signs.map(sign => sign.id));
const scenarioIds = new Set(scenarios.map(scenario => scenario.id));
const unique = items => new Set(items).size === items.length;

if (TEST_COUNT !== 20 || BOOK_TESTS.length !== 20) problems.push(`expected 20 book tests, found ${BOOK_TESTS.length}`);

BOOK_TESTS.forEach((book, index) => {
  const label = `book test ${index + 1}`;
  if (book.panels.length !== PANEL_QUESTIONS) problems.push(`${label}: ${book.panels.length} panels instead of ${PANEL_QUESTIONS}`);
  for (const id of book.panels) if (!signIds.has(id)) problems.push(`${label}: unknown panel id "${id}"`);
  for (const id of book.scenarios) if (!scenarioIds.has(id)) problems.push(`${label}: unknown situation id "${id}"`);

  const situations = BOOK_SITUATIONS[index] ?? [];
  if (situations.length !== PRIORITY_QUESTIONS) problems.push(`${label}: ${situations.length} situations instead of ${PRIORITY_QUESTIONS}`);
  situations.forEach((situation, position) => {
    const where = `${label} situation ${position + 1}`;
    if (!SIT_PROMPTS[situation.ask]) problems.push(`${where}: unknown question type "${situation.ask}"`);
    if (!SIT_RULES[situation.rule]) problems.push(`${where}: unknown rule "${situation.rule}"`);
    if (situation.lead && !SIT_VEHICLES[situation.lead] && !SIT_ANSWERS[situation.lead]) {
      problems.push(`${where}: unknown vehicle "${situation.lead}"`);
    }
    if (situation.answer && !SIT_ANSWERS[situation.answer] && !SIT_VEHICLES[situation.answer]) {
      problems.push(`${where}: unknown answer "${situation.answer}"`);
    }
    if ((situation.ask === "first" || situation.ask === "stopFirst") && !situation.lead) {
      problems.push(`${where}: missing leading vehicle`);
    }
    const keys = situationAnswerKeys(situation);
    if (new Set(keys).size !== 3) problems.push(`${where}: the three answers are not distinct`);
    for (const key of keys) {
      if (!SIT_ANSWERS[key] && !SIT_VEHICLES[key]) problems.push(`${where}: unknown answer "${key}"`);
    }
    const image = join(root, "public", "exams", `test-${String(index + 1).padStart(2, "0")}-${position + 1}.jpg`);
    if (!existsSync(image)) problems.push(`${where}: missing picture ${image}`);
  });
});

if (examTests.length !== TEST_COUNT) problems.push(`expected ${TEST_COUNT} generated tests, found ${examTests.length}`);

for (const test of examTests) {
  const { questions } = test;
  if (questions.length !== QUESTIONS_PER_TEST) {
    problems.push(`${test.id}: ${questions.length} questions instead of ${QUESTIONS_PER_TEST}`);
  }

  const panels = questions.filter(question => question.kind === "panel");
  const priorities = questions.filter(question => question.kind === "situation");
  if (panels.length !== PANEL_QUESTIONS) problems.push(`${test.id}: ${panels.length} panel questions instead of ${PANEL_QUESTIONS}`);
  if (priorities.length !== PRIORITY_QUESTIONS) problems.push(`${test.id}: ${priorities.length} situation questions instead of ${PRIORITY_QUESTIONS}`);
  if (questions.slice(0, PANEL_QUESTIONS).some(question => question.kind !== "panel")) problems.push(`${test.id}: panels must come first`);
  // The book prints some signs twice on a page, so repeats are expected: each
  // panel question must match its page entry, in order, duplicates included.
  const printed = BOOK_TESTS[test.number - 1].panels;
  panels.forEach((question, position) => {
    if (question.sign.id !== printed[position]) {
      problems.push(`${test.id}: panel ${position + 1} shows "${question.sign.id}" instead of "${printed[position]}"`);
    }
  });
  if (!unique(priorities.map(question => question.image))) problems.push(`${test.id}: the same situation picture is shown twice`);

  for (const question of questions) {
    const expected = question.kind === "panel" ? 4 : 3;
    if (question.options.length !== expected) problems.push(`${test.id}/${question.id}: ${question.options.length} options instead of ${expected}`);
    if (!unique(question.options.map(option => option.key))) problems.push(`${test.id}/${question.id}: duplicated option keys`);
    if (!Number.isInteger(question.answer) || question.answer < 0 || question.answer >= question.options.length) {
      problems.push(`${test.id}/${question.id}: answer index out of range`);
    }
    if (question.kind === "panel" && !existsSync(join(root, "public", question.sign.icon))) {
      problems.push(`${test.id}/${question.id}: missing artwork ${question.sign.icon}`);
    }
  }
}

rmSync(outDir, { recursive: true, force: true });

if (problems.length) {
  console.error(`Content check failed (${problems.length} problem(s)):`);
  for (const problem of problems) console.error(` - ${problem}`);
  process.exit(1);
}

console.log(`Content check passed: ${examTests.length} book tests x ${QUESTIONS_PER_TEST} questions (${PANEL_QUESTIONS} panels + ${PRIORITY_QUESTIONS} situations).`);
