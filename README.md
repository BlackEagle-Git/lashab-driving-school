# Lashab Auto-école — driving-school platform

Website and training application for Lashab Auto-école (Sidi Bel Abbès): a public
landing page plus a learner space with the road-sign catalogue, animated 3D
right-of-way scenarios and a full exam-preparation section.

## Features

- **Landing page** (`/`): bilingual French / Arabic presentation, contact details,
  phone, maps and social links.
- **Learner space** (`/app`): dashboard, progress, sign library (169 panels, six
  families) and 3D situation scenarios in seven levels.
- **Exam preparation** (`/app` → *Examens blancs*): the 20 tests of the training
  book. Each test reproduces its page — **the 16 printed panels in order, then
  the 8 situations, shown with the picture printed on the page** (24 questions) —
  with single choice,
  immediate correction and a final score. The pass mark is **20/24**. Scores are
  kept in `localStorage` (`lashab-exam-results`) so the grid shows best results.
- **3D scenes**: `src/components/RoadScene3D.tsx` (three.js) renders each
  priority scenario as a small diorama with vehicles, signs and traffic lights.

## Stack

Next.js 16 (App Router) · React 19 · TypeScript · Tailwind CSS 4 + hand-written
CSS in `src/app/globals.css` · three.js · Drizzle ORM + PostgreSQL · lucide-react.

## Getting started

```bash
npm install
cp .env.example .env        # then set DATABASE_URL
npm run db:push             # create the learner_progress table
npm run dev                 # http://localhost:3000
```

The training application works without a database: progress is stored locally
and the `/api/progress` calls fail silently. The database is only needed to keep
progress across devices.

## Scripts

| Script | Purpose |
| --- | --- |
| `npm run dev` | Development server |
| `npm run build` / `npm run start` | Production build and server |
| `npm run lint` | ESLint |
| `npm run typecheck` | TypeScript, no emit |
| `npm run check:content` | Verifies the 20 exam tests: 16 panels + 8 priorities each, valid answers, unique questions, existing artwork |
| `npm run db:push` | Apply the Drizzle schema to the database |

## Project layout

```
src/app/                 routes: landing page, /app learner space, /api/*
src/components/          RoadScene3D (three.js) and ExamPrep (test engine UI)
src/lib/signs.ts         the 169-panel catalogue (id, FR/AR labels, family, artwork)
src/lib/scenarios.ts     animated scenarios, including the level-6 priority set
src/lib/examBook.ts      the 20 book pages: the 16 panel ids, in page order
src/lib/examSituations.ts the 8 situations per page: answer, distractors, rule
public/exams/            the situations cropped from the scanned pages
src/lib/exams.ts         turns a book page into an exam test (options, order)
src/db/                  Drizzle client and schema
public/signs/            panel artwork (SVG)
scripts/check-exams.mjs  content-integrity check used by `npm run check:content`
```

## Editing content

- **Panels**: add an entry to `signs` in `src/lib/signs.ts` and drop the SVG in
  `public/signs/`. `npm run check:content` fails when an artwork path is missing.
- **Priority scenarios**: add a `level: 6` scenario to `src/lib/scenarios.ts`; the
  exam generator automatically uses level-6 scenarios for the priority part.
- **Exam tests**: `BOOK_TESTS` in `src/lib/examBook.ts` holds, per test, the 16
  panel ids in page order and the 8 situation ids. `src/lib/exams.ts` turns those
  into questions (four options, deterministic order, duplicate panel replaced by
  another sign of the same family).

## Known limitations

- No accounts yet: progress is bound to a random `learnerId` kept in
  `localStorage`, so clearing browser storage resets it.
- Test results are local to the browser; only the general progress is synced to
  PostgreSQL.
- The book scans in `tests/` are the source of the exam content and are kept out
  of version control. Panels with no exact equivalent in the catalogue (speed
  advice 70, customs halt, taxi stand, kilometre marker, lane speeds, marker
  post, route cartouche, end of 110) were added with artwork drawn for this
  project. The 8 situations of each page are the book's own drawings, cropped
  into `public/exams/` and displayed with the question that goes with them.
