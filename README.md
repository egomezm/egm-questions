# Questions

A minimal, front-end-only React + TypeScript app that serves random discussion questions. Built into a static bundle and hosted on GitHub Pages at https://questions.egmzone.com/ (also works under `/egm-questions/`, since asset paths are relative). No backend, accounts, analytics or long-term storage.

## Features

- Loads questions from `public/questions.json` at runtime (replace or edit the file, no rebuild logic needed)
- Browse and multi-select categories, with counts and search
- Random question from the selected categories (or everything), preferring unseen ones
- Session tracking in `sessionStorage` (cleared when the tab closes); when a filter is exhausted the app says so and offers **Start over**
- Controls: Previous (`←`; revisited questions get a dashed card and an "Already seen" tag), Next question (also `→` or `n`), Change category, Reset used questions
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

GitHub Actions (`.github/workflows/ci.yml`) runs format check, lint, tests and build on every push/PR and deploys `dist/` to GitHub Pages from `main` (enable Pages with Source: GitHub Actions).

## Versioning

Major.Minor.Patch in `package.json`, shown in the footer. See `Docs/egm-questions-plan.md`.
