# egm-questions plan

## Overview

"Questions" is a personal, front-end-only React app that shows random discussion questions from a local JSON file. It is built to a static bundle and hosted on GitHub Pages at https://questions.egmzone.com/ (served from the domain root; the build emits `404.html` as an SPA fallback). There is no backend, no accounts, no analytics and no long-term persistence.

## Stack

- Vite + React + TypeScript, npm, Node 20
- React state only (custom hook `useQuestionSession`), CSS modules, no UI library
- ESLint + Prettier, Vitest + Testing Library
- GitHub Actions: format check, lint, test, build, deploy to Pages

## Behavior

- Questions load from `public/questions.json` via `fetch` at runtime; keys are normalized case-insensitively (`Id`/`id`, `Question`/`question`), invalid rows and duplicate ids are skipped
- Routes (tiny History API router in `src/lib/router.ts`, no dependency): `/` landing page (purpose: friendly debate, communication skills, train of thought, getting to know someone), `/categories` (counts, search, multi-select), `/questions?category=science&id=123`
- The URL is the source of truth for category and question; the address bar is kept in sync with the current question; empty category means all
- Drawing: random among unused questions in the selected pool
- Session tracking: used ids and question history are kept in `sessionStorage` (session only)
- When the pool is exhausted the UI says so and offers "Start over" (clears used ids for that filter only); the header "Reset" button clears everything; the header groups Categories, Reset (question page) and Ask at the top right, and swiping the card left/right goes next/previous (native touch events, `touch-action: pan-y`)
- Previous/Next walk back through the session's shown questions (kept in `sessionStorage`); a revisited question is styled differently (dashed card, "Already seen" tag, muted italic text)
- Load failure shows a friendly error with retry

## Conventions

- Version: Major.Minor.Patch in `package.json`, shown in the footer (current: 0.7.0)
- Data lives in `public/questions.json` so it is easy to edit or replace
- Dataset (v0.7.0): 5,462 questions in 30 subject-based categories. Two review passes checked clarity (plain words, one idea, ends with "?"), category fit and near-repeats; nonsensical template questions were rewritten, duplicates removed, and thin categories (Travel, Fashion, Gaming, History, Music, Sports, Animals, Space, Humor, Food) topped up with hand-written questions

## Structure

- `src/lib`: data loading/normalization, draw logic, session storage, `useQuestionSession`
- `src/pages`: `Landing`, `Categories`, `Questions`
- `src/components`: `Layout` (logo header, nav, footer), `Link`
- `src/App.tsx`: route switch
- `public`: logo-derived favicons, manifest, `questions.json`
