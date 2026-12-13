# egm-questions plan

## Overview

"Questions" is a personal, front-end-only React app that shows random discussion questions from a local JSON file. It is built to a static bundle and hosted on GitHub Pages at https://questions.egmzone.com/ (relative asset paths, so it also works under `/egm-questions/`). There is no backend, no accounts, no analytics and no long-term persistence.

## Stack

- Vite + React + TypeScript, npm, Node 20
- React state only (custom hook `useQuestionSession`), CSS modules, no UI library
- ESLint + Prettier, Vitest + Testing Library
- GitHub Actions: format check, lint, test, build, deploy to Pages

## Behavior

- Questions load from `public/questions.json` via `fetch` at runtime; keys are normalized case-insensitively (`Id`/`id`, `Question`/`question`), invalid rows and duplicate ids are skipped
- Categories: list with counts, search, multi-select; empty selection means all
- Drawing: random among unused questions in the selected pool
- Session tracking: used ids, selected categories and the current question are kept in `sessionStorage` (session only)
- When the pool is exhausted the UI says so and offers "Start over" (clears used ids for that filter only); "Reset used questions" clears everything
- Previous/Next walk back through the session's shown questions (kept in `sessionStorage`); a revisited question is styled differently (dashed card, "Already seen" tag, muted italic text)
- Load failure shows a friendly error with retry

## Conventions

- Version: Major.Minor.Patch in `package.json`, shown in the footer (current: 0.3.0)
- Data lives in `public/questions.json` so it is easy to edit or replace

## Structure

- `src/lib`: data loading/normalization, draw logic, session storage, `useQuestionSession`
- `src/components`: `CategoryPicker` (modal dialog)
- `src/App.tsx`: layout and question card
