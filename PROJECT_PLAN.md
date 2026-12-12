# Project plan

## Increment 1 — Public portfolio (delivered)

- Editorial design system: paper/ink palette, Instrument Serif display type,
  mono labels, hairline rules instead of cards.
- Seven chapters: Introduction, Journey, Mindset, Selected Work, Technical
  Universe, Beyond Engineering, Let's Connect.
- Navigation: fixed chapter rail with active state, header index overlay,
  direct section links, `J`/`K` keyboard movement, scroll progress.
- Interactive surfaces: expandable journey timeline, per-project accordion case
  studies with distinct architecture sketches, technology selector with detail
  panel.
- SEO: metadata, Open Graph, Twitter card, JSON-LD `Person`, sitemap, robots,
  `noindex` admin route.
- Accessibility: skip link, landmarks, focus rings, ARIA state on controls,
  reduced-motion fallbacks.
- Hidden admin entrance (`RAK.` monogram, five clicks) revealing `/admin`.

## Increment 2 — Backend foundation (partially delivered)

The public content now lives in Supabase PostgreSQL (`supabase/migrations`) and
is read server-side with published-only row level security, so the schema has a
working first slice: journey, principles, projects, project sections, technology
categories, technologies, explorations and contact links. Remaining work:

1. FastAPI service with Pydantic schemas and layered API/service/repository
   structure.
2. The rest of the PRD entity set (`admin_users`,
   `chapters`, `content_blocks`, `projects`, `project_sections`,
   `technologies`, `technology_categories`, `project_technologies`,
   `media_assets`, `project_media`, `themes`, `navigation_items`, `revisions`,
   `audit_logs`, `contact_submissions`).
3. Public read endpoints that expose published snapshots only.
4. Health/readiness endpoints and API tests.

## Increment 3 — Authentication and admin shell (partially delivered)

Delivered:

- One administrator configured through environment variables; no public
  registration, account list or email reset.
- scrypt password hashing with constant-time comparison (documented deviation
  from the PRD's Argon2id; see `DECISIONS.md`).
- Server-issued `HMAC-SHA256` sessions in an `HttpOnly`, `SameSite=Lax` cookie,
  CSRF enforcement through server actions, per-IP rate limiting on sign-in,
  sign-out and eight-hour expiry.
- `/admin` guarded on the server for every request.

Remaining:

- Dashboard, story manager, project manager, technology manager, media library,
  site settings, design studio, interaction manager.
- Drafts, autosave, admin-only preview, atomic publish, revision restore,
  audit log.

## Increment 4 — Hardening (not started)

- Integration and end-to-end tests, security review, performance measurement
  against LCP ≤ 2.5s / INP ≤ 200ms / CLS ≤ 0.1, deployment and rollback docs.

## Owner inputs still required

- Email address, GitHub and LinkedIn URLs, résumé PDF.
- Confirmed project status, repository/demo links and technical component lists.
- Any dated academic or professional milestones.
