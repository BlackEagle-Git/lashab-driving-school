// Content integrity check for the exam-preparation tests.
// Run with: npm run check:content
//
// Validates the 20-test structure against the book format (16 panel questions
// followed by 8 priority scenarios), that every correct answer is reachable,
// and that every referenced panel artwork exists under /public.
//
// The curriculum modules are TypeScript sources with extension-less imports,
// so they cannot be imported by Node directly. They are compiled to a temp
// folder with the TypeScript compiler API and then required from there.

import { existsSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import ts from "typescript";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const outDir = mkdtempSync(join(tmpdir(), "lashab-content-check-"));

const program = ts.createProgram(
  ["src/lib/signs.ts", "src/lib/scenarios.ts", "src/lib/exams.ts"].map(file => join(root, file)),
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

const problems = [];
if (examTests.length !== TEST_COUNT) problems.push(`expected ${TEST_COUNT} tests, found ${examTests.length}`);

const unique = items => new Set(items).size === items.length;

for (const test of examTests) {
  const { questions } = test;
  if (questions.length !== QUESTIONS_PER_TEST) {
    problems.push(`${test.id}: ${questions.length} questions instead of ${QUESTIONS_PER_TEST}`);
  }

  const panels = questions.filter(q => q.kind === "panel");
  const priorities = questions.filter(q => q.kind === "priority");
  if (panels.length !== PANEL_QUESTIONS) problems.push(`${test.id}: ${panels.length} panel questions instead of ${PANEL_QUESTIONS}`);
  if (priorities.length !== PRIORITY_QUESTIONS) problems.push(`${test.id}: ${priorities.length} priority questions instead of ${PRIORITY_QUESTIONS}`);
  if (questions.slice(0, PANEL_QUESTIONS).some(q => q.kind !== "panel")) problems.push(`${test.id}: panels must come first`);

  if (!unique(panels.map(q => q.sign.id))) problems.push(`${test.id}: duplicated panel`);
  if (!unique(priorities.map(q => q.scenario.id))) problems.push(`${test.id}: duplicated priority scenario`);

  for (const question of questions) {
    const expected = question.kind === "panel" ? 4 : question.scenario.choices.length;
    if (question.options.length !== expected) problems.push(`${test.id}/${question.id}: ${question.options.length} options instead of ${expected}`);
    if (!unique(question.options.map(option => option.key))) problems.push(`${test.id}/${question.id}: duplicated option keys`);
    if (!Number.isInteger(question.answer) || question.answer < 0 || question.answer >= question.options.length) {
      problems.push(`${test.id}/${question.id}: answer index out of range`);
    }
    if (question.kind === "panel" && !existsSync(join(root, "public", question.sign.icon))) {
      problems.push(`${test.id}/${question.id}: missing artwork ${question.sign.icon}`);
    }
  }

  if (!unique(questions.map(q => q.options[q.answer]?.key))) problems.push(`${test.id}: duplicated correct answer keys`);
}

rmSync(outDir, { recursive: true, force: true });

if (problems.length) {
  console.error(`Content check failed (${problems.length} problem(s)):`);
  for (const problem of problems) console.error(` - ${problem}`);
  process.exit(1);
}

console.log(`Content check passed: ${examTests.length} tests x ${QUESTIONS_PER_TEST} questions (${PANEL_QUESTIONS} panels + ${PRIORITY_QUESTIONS} priorities).`);
