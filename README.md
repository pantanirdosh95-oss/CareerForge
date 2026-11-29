# CareerForge AI

A career workspace for university students and early-career professionals: a personalized roadmap, an application tracker that keeps itself in sync, resume analysis, skill-gap planning, interview practice and short Stoic reflections.

> **Status: early access, frontend only.** All features run in the browser and store data locally (localStorage + IndexedDB). There are no accounts, no backend, no AI model and no live job listings yet. See [docs/LAUNCH.md](docs/LAUNCH.md) for what's required before a public launch.

## Quick start

```bash
cd frontend
npm install
npm run dev        # http://localhost:3000
```

| Command | What it does |
| --- | --- |
| `npm run dev` | Development server |
| `npm run build` | Production build (typechecks too) |
| `npm run lint` | ESLint |
| `npm test` | Unit tests (Vitest): reducer, selectors, analysis |
| `npm run e2e` | End-to-end tests (Playwright, uses installed Microsoft Edge). Run `npm run build` first |

## What works today

| Area | Highlights |
| --- | --- |
| Landing page | Live resume-vs-job demo using the real analysis engine; preview data clearly labeled |
| Onboarding | 7-step wizard (education, studies, target role, skills, preferences, goals) that generates a plan |
| Dashboard | Readiness ring, proactive suggestions, stats, pipeline + weekly charts, reminders, weekly goals, milestones, activity |
| Roadmap | 10 stages measured only from real data; explains how readiness is computed |
| Applications | Add/edit/delete with validation; search, filter, sort; cards, list, timeline, Kanban (drag and drop + keyboard) |
| Resumes | Upload (PDF/Word/txt), preview, rename, replace, download, delete; keyword/skill/format analysis with explained scoring |
| Skills | Role skill maps, gap analysis, learning roadmap with projects, job-description comparison |
| Interview prep | Question bank, STAR editor, rule-based feedback, checklist, history |
| Career Center | Personalized guides and a searchable resource library |
| Reflections | Daily Stoic reflection (quotations vs paraphrases labeled), journal; optional support after a rejection |
| Settings | Dark/light/system theme, reduced motion, tips, reflections; JSON export/import; delete all data |

## Architecture (frontend)

```
frontend/
  app/                 Next.js App Router routes ((app)/ = workspace with sidebar)
  components/
    views/             One client component per page
    ui/                Design-system primitives (Modal, Field, Progress, Icon, Toast…)
    landing/           Public pages
  lib/
    types.ts           Domain model
    store/             Pure reducer (+ activity log), localStorage/IndexedDB persistence, React provider
    selectors.ts       All derived numbers: stats, roadmap, readiness, achievements, suggestions
    analysis.ts        Resume/job keyword matching, format checks, answer feedback
    content/           Skills, roles, questions, guides, tips, Stoic reflections
  tests/               Vitest unit tests
  e2e/                 Playwright journeys
```

Every number on screen is derived from stored data by pure functions in `lib/selectors.ts`, so the dashboard, roadmap, activity and achievements can't drift out of sync. The persistence layer (`lib/store/storage.ts`) is the single seam that will be replaced by the FastAPI backend.
