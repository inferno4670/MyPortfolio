# Rehan Aslam Khan — Engineering Portfolio

An editorial, chapter-based engineering portfolio. Built from the product
requirements in `Rehan_Aslam_Khan_Portfolio_PRD_v2.pdf` and the implementation
prompt in `Portfolio_Master_Prompt_for_AI_IDE.md`.

Seven chapters, direct navigation, keyboard shortcuts, an interactive timeline,
two independent project case studies, and a technology inventory with honest
states rather than proficiency percentages.

## Stack

- Next.js (App Router), React, TypeScript
- Tailwind CSS v4 with a custom token set
- Motion for purposeful, reduced-motion-aware animation
- Fonts: Instrument Serif (display), Inter (text), JetBrains Mono (labels)

Content is read from Supabase when it is configured and falls back to
`content/site.ts` otherwise, so the site also runs with no database at all.

## Run locally

```bash
bun install     # or npm install
bun run dev     # http://localhost:3000
```

Checks:

```bash
bun run typecheck
bun run build
```

## Structure

```
app/                 routes, metadata, sitemap, robots, admin placeholder
components/          one file per chapter surface; client only where interactive
content/site.ts      typed fallback content, and the source of the database seed
lib/content.ts       server-side content resolver (Supabase, then local fallback)
lib/supabase.ts      server-only client using the publishable key
supabase/            content schema migration and generated seed
scripts/             seed generator
```

Content is typed and centralised in `content/site.ts`. Edit it to change copy
without touching layout code. Chapters, projects, journey entries, principles
and technologies all follow explicit interfaces.

### Placeholders

The PRD forbids invented facts. Anything the owner has not supplied — email,
GitHub, LinkedIn, résumé file, project status, repository links, component-level
project detail — is `null` in the content file and renders as a clearly marked
"pending confirmation" placeholder. Set the values in `content/site.ts` to
publish them. Do not replace a placeholder with a guess.

## Interaction and accessibility

- Fixed chapter rail (desktop) with active-section tracking via
  `IntersectionObserver`, plus an `Index` overlay reachable from the header.
- `J` / `K` move to the next or previous chapter; `Esc` closes the index.
- Skip link, semantic landmarks, visible focus rings, `aria-expanded` on every
  accordion, `aria-pressed` on technology selection.
- All motion is disabled under `prefers-reduced-motion: reduce`.
- Colour contrast is built on a paper/ink pair with one accent.

## Administrator access

Click the `RAK.` monogram in the footer five times within about two seconds to
reveal the `Administrator` link. The easter egg is discovery only: `/admin` is
`noindex`, and the route guard — not the hidden link — is the access control.

Access is a single administrator configured on the server:

```bash
bun run admin:password   # choose the ID and password; writes .env.local
```

That command writes `ADMIN_ID`, an `ADMIN_PASSWORD_HASH` (scrypt with a random
salt) and, if missing, a generated `AUTH_SECRET`. Restart the dev server
afterwards. With nothing configured, `/admin/login` explains the setup step and
refuses to sign anyone in — there is no default password.

How the session works:

- credentials are checked on the server against the scrypt hash, with
  constant-time comparison;
- a signed (`HMAC-SHA256`), `HttpOnly`, `SameSite=Lax` cookie is issued for eight
  hours (`Secure` in production) and can be ended from `/admin`;
- five failed attempts per IP per fifteen minutes are rejected, with the same
  message for an unknown ID and a wrong password;
- no public registration, no account list and no email reset.

## Editing content in the app

After sign-in, `/admin` is a full editor. Tabs cover identity and metadata, the
introduction, the note under each chapter, look and feel, and every content
table: journey entries, principles, case studies, case-study sections, technology
categories, technologies, explorations and contact links.

- Each table lets you add a row, edit every column, reorder with `↑` / `↓`,
  publish or hide with the `published` checkbox, and delete a row.
- *Look & feel* sets the three typefaces, the colour tokens and the logo
  monogram, and uploads a logo image, a hero image or a library image. Uploads go
to the public `media` bucket; the returned link can be pasted into any image
  field, including a case study's `image` column.
- Saving revalidates the public pages, so a change is visible on the site at
  once instead of after the five-minute cache.

Writes need the service role key, because the public key is read-only:

```bash
SUPABASE_SERVICE_ROLE_KEY=<service role key>   # server only, never NEXT_PUBLIC_
```

Add it to `.env.local` and restart. Without it the editor still opens, states
that writing is off, and saves nothing.

## Environment

```bash
NEXT_PUBLIC_SITE_URL=http://localhost:3000  # canonical origin: metadata, sitemap, robots
SUPABASE_URL=https://<project-ref>.supabase.co
SUPABASE_ANON_KEY=<publishable key>
SUPABASE_SERVICE_ROLE_KEY=<service role key>  # admin writes and uploads only
```

`SUPABASE_URL` and `SUPABASE_ANON_KEY` are server-only and must never be given a
`NEXT_PUBLIC_` prefix. The publishable key can only read rows with
`published = true`; row level security is the boundary, not the key.

## Content in Supabase

1. Apply the schema to a Supabase project:

   ```bash
   supabase link --project-ref <project-ref>
   supabase db push
   ```

2. Generate the seed from the typed content file, then load it (or paste
   `supabase/seed.sql` into the Supabase SQL editor):

   ```bash
   bun scripts/generate-seed.ts
   psql "$DATABASE_URL" -f supabase/seed.sql
   ```

3. Put the project URL and publishable key in `.env.local` and restart.

Each table has `position` for ordering and `published` for visibility. Set
`published = false` to hide a row. Unconfirmed facts stay `null`: `contact_links`
rows with a null value still render as marked placeholders rather than being
invented. Content is read on the server and cached for five minutes, and
`/admin` reports whether the live source is Supabase or the local fallback.

## Deployment

The frontend is a standard Next.js app and deploys to Vercel or any Node host.
The PRD's architecture keeps frontend and backend as separate services, so the
admin API can be deployed independently later without restructuring the public
experience.
