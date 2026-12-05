# Lashab Auto-école

A Next.js 16 / React 19 bilingual (French/Arabic) road-code learning app. The learner area is available at `/app`; the public landing page is `/`.

## Development

```bash
npm ci
npm run dev
```

Then open `http://localhost:3000`. `npm run typecheck`, `npm run lint`, and `npm run build` are the project checks. The app can use `DATABASE_URL` for PostgreSQL-backed progress; without a configured database, progress storage endpoints return an error and the UI falls back to browser local storage.

## Exam preparation

In the learner area choose **Mes parcours → Examen blanc**. The exam-prep flow offers 20 papers, each with 16 sign-identification questions and 8 priority-situation questions, immediate answer feedback, progress indication, a score breakdown, and restart/test selection. French and Arabic labels follow the app language setting.

## Content and important data limitation

The practice papers currently build repeatable question sequences from the existing sign and scenario curriculum (`src/lib/curriculum.ts`). Google Drive currently contains 20 test-sheet JPGs and 5 panel reference JPGs, but the sheets are image scans and do not expose machine-readable answer keys. The source test sheets have not yet been transcribed or added to the application. Consequently, the current interactive papers are not verified reproductions of each scanned test, and their priority situations do not claim to match a particular source sheet. A content pass should transcribe the 20 source sheets, verify the names against the supplied panel references and have a qualified instructor validate every correct answer before representing them as exact official practice tests.

## Review notes / follow-up improvements

- Add unit tests for question generation, sign answer matching, scoring, localization, and progress API validation; there is currently no test script or test suite.
- Fix the existing ESLint errors in learner/landing effects and `RoadScene3D` ref handling; `npm run lint` currently fails although typecheck and production build pass.
- Resolve the `npm ci` audit report (13 dependency advisories reported at time of review, including one critical) with a reviewed lockfile update rather than blindly applying force upgrades.
- Review the learner progress API: validate score bounds and payload sizes, and consider server-side identity/authentication before treating client-submitted scores as trustworthy.
- Verify panel labels, regional Algerian road-code rules, image attribution/licensing, and all Arabic translations against instructor-approved source material.
