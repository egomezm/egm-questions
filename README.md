# egm-questions

React + TypeScript + Vite static app. Built locally into `dist/` (HTML/JS/CSS only) and hosted on GitHub Pages at `/egm-questions/`. Data is read/written via client-side `fetch` calls to an external API.

## Setup

```bash
npm install
cp .env.example .env   # set VITE_API_BASE_URL
npm run dev
```

## Scripts

| Script                            | Purpose                         |
| --------------------------------- | ------------------------------- |
| `npm run dev`                     | Dev server                      |
| `npm run build`                   | Type-check and build to `dist/` |
| `npm run preview`                 | Serve the built bundle          |
| `npm run lint`                    | ESLint                          |
| `npm run format` / `format:check` | Prettier                        |
| `npm test`                        | Vitest + Testing Library        |

## API

Base URL comes from `VITE_API_BASE_URL` (inlined at build time). The example feature expects `GET /questions` and `POST /questions` (`{ "text": string }`). The API must allow CORS from the site origin.

## Routing

Hash routing (`/#/path`) so deep links work on static hosting with no server fallback.

## Deploy

GitHub Actions (`.github/workflows/ci.yml`) runs format check, lint, tests and build on every push/PR, and deploys `dist/` to GitHub Pages from `main`. Set the repo variable `VITE_API_BASE_URL` and enable Pages (Source: GitHub Actions).

## Versioning

Major.Minor.Patch in `package.json`; shown in the footer.

See `Docs/egm-questions-plan.md` for the project plan.
