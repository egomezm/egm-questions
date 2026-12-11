# egm-questions plan

## Overview

Personal React app for managing questions, served as a static bundle on GitHub Pages under `/egm-questions/`. All persistence goes through client-side `fetch` calls to an external API (base URL TBD, no auth, CORS to be confirmed).

## Stack

- Vite + React + TypeScript, npm, Node 20
- React Router (hash routing)
- Plain `fetch` with a typed client (`src/api`)
- React state/context, CSS modules
- ESLint + Prettier, Vitest + Testing Library
- GitHub Actions: format check, lint, test, build, deploy to Pages

## Conventions

- Version: Major.Minor.Patch in `package.json`, shown in the footer (current: 0.1.0)
- Database tables (owned by the backend) use the `questions_` prefix
- `.env.example` keys stay empty

## Structure

- `src/api`: fetch client and typed endpoints
- `src/features/questions`: questions list/add page
- `src/components`: layout and footer

## Open items

- API base URLs per environment (dev/qa/prod)
- CORS status and auth needs of the backend
- Real purpose and data model for questions
