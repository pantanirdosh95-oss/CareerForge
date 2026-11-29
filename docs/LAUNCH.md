# Launch readiness

**Assessment (Nov 2026): not ready for public launch.** The frontend is complete for single-user, local use and is tested. The production requirements (accounts, a real AI agent, job discovery, cloud storage, notifications, admin tools) depend on a backend and external services that don't exist yet.

## Built and verified

- All 20 pages build statically; typecheck and lint are clean.
- 21 frontend unit tests and 13 backend API tests (auth, sessions, rate limits, data isolation, sync conflicts, verification, reset, deletion).
- 11 Playwright end-to-end journeys (run against the real API) against the production build, each asserting zero console or page errors: landing demo, onboarding → personalized dashboard/roadmap/skills, application tracker (validation, status changes, all 4 views, rejection support, persistence, delete), resume upload/analysis/preview, interview practice, settings (theme persistence, export, journal), every nav page + 404, and the mobile drawer with no horizontal overflow.

## Not built: launch blockers

| Requirement | Why it's blocked | What's needed |
| --- | --- | --- |
| Accounts, email verification, password reset, OAuth | Needs a backend, database, email provider | Decision on auth approach; email provider account; Google/GitHub OAuth apps |
| Cross-device sync, server persistence | Needs backend + PostgreSQL | FastAPI service, migrations, per-user isolation |
| AI career agent (chat, memory, tool calling) | Needs backend + AI provider | AI provider account and API key (server-side only); usage limits/budget |
| AI resume feedback, PDF/Word text extraction | Needs backend document processing | Server-side parsing; private object storage |
| Job discovery + alerts | Needs licensed data sources | Choose permitted job APIs; accept their terms; API keys |
| Notifications (email/push), scheduled jobs | Needs worker + scheduler + email | Redis + worker process; email provider |
| Admin dashboard, RBAC | Depends on accounts | — |
| Legal | Privacy page is a draft describing local-only storage | Lawyer-reviewed privacy policy and terms of service |
| Quote verification | Stoic quotations were written from known public-domain translations | Spot-check each `kind: "quote"` in `frontend/lib/content/stoic.ts` against the cited edition |
| Accessibility audit | Built to good practices; not formally audited | Screen-reader testing (NVDA/VoiceOver) and an audit before claiming conformance |

## Proposed backend plan (for approval)

1. **API skeleton**: FastAPI, PostgreSQL (SQLAlchemy + Alembic), Docker Compose, health check, structured logging, CI (GitHub Actions: lint, test, build).
2. **Accounts**: registration, verification, sessions, per-user data isolation; migrate the frontend store from localStorage to API calls (`lib/store/storage.ts` is the seam), with a one-time import of local data.
3. **Files**: private object storage for resumes, signed short-lived URLs, server-side text extraction.
4. **AI agent**: server-side model calls with tool use over validated endpoints (read profile/apps/resumes, add application, set reminder: always with user confirmation for writes), persistent threads, user-editable memory, rate limits and cost tracking. Treat job descriptions and resumes as untrusted input (prompt-injection safeguards).
5. **Job discovery**: scheduled ingestion from approved sources, dedupe, expiry checks, matching, alerts.
6. **Notifications, admin, hardening**: email/in-app notifications, admin metrics, security review, load test.

## Cost drivers (verify current pricing before deciding)

Hosting for a small app (frontend + API + Postgres + Redis) typically runs from free tiers to tens of dollars per month at low traffic. **AI model usage is the main variable cost** and scales with conversations; it needs per-user limits. Job-data APIs range from free tiers to paid licenses. Domain is about $10–20/year. No paid service should be provisioned without explicit approval.
