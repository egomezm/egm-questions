# Questions

A minimal, front-end-only React + TypeScript app that serves random discussion questions. Built into a static bundle and hosted on GitHub Pages at https://questions.egmzone.com/ (served from the domain root). No backend, accounts, analytics or long-term storage.

## Features

- Loads questions from `public/questions.json` at runtime (replace or edit the file, no rebuild logic needed)
- Three pages with clean URLs (History API, no router dependency): `/` landing page explaining the purpose, `/categories` to browse and multi-select categories (counts, search), and `/questions?category=science&id=123` for a question (both params optional; `category` takes comma-separated slugs, and the address bar always reflects the current question so it can be shared)
- Logo + favicon set (ICO, PNG, Apple touch icon, web manifest) generated from the supplied logo

- Random question from the selected categories (or everything), preferring unseen ones
- Session tracking in `sessionStorage` (cleared when the tab closes); when a filter is exhausted the app says so and offers **Start over**
- Controls: Previous (`←`; revisited questions get a dashed card and an "Already seen" tag), Next question (right-aligned; also `→` or `n`), swipe the card left/right for next/previous (native touch events). The header holds Categories, Reset (clears used questions) and Ask
- Current category and "N of M left" indicator, light/dark theme, mobile-friendly, graceful load-error screen

## questions.json format

A list of objects. `id`, `question` and `category` are required (key casing doesn't matter); `answer` is optional and shown behind a "Reveal answer" link.

```json
[{ "id": 1, "question": "Is a hot dog a sandwich?", "category": "food" }]
```

Invalid rows and duplicate ids are skipped.

## Develop

```bash
npm install
npm run dev
```

| Script                            | Purpose                         |
| --------------------------------- | ------------------------------- |
| `npm run build`                   | Type-check and build to `dist/` |
| `npm run preview`                 | Serve the built bundle          |
| `npm run lint`                    | ESLint                          |
| `npm run format` / `format:check` | Prettier                        |
| `npm test`                        | Vitest + Testing Library        |

## Deploy

The build also emits `404.html` (a copy of `index.html`) so deep links like `/categories` work on GitHub Pages. GitHub Actions (`.github/workflows/ci.yml`) runs format check, lint, tests and build on every push/PR and deploys `dist/` to GitHub Pages from `main` (enable Pages with Source: GitHub Actions).

## Versioning

Major.Minor.Patch in `package.json`, shown in the footer. See `Docs/egm-questions-plan.md`.
