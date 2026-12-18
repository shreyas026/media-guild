# Media Guild — SIET

The official site for **Media Guild**, the student film and media collective of Sri Shakthi Institute of Engineering and Technology, Coimbatore — home of the **Nizhalpadavi Awards**.

**Live:** [media-guild-siet.vercel.app](https://media-guild-siet.vercel.app)

## What is here

A cinematic, eight-chapter single-page experience plus a dedicated festival route:

- **The Guild** — who the collective is
- **The Creed** — the standing order: follow your passion
- **The Work** — the seven official Guild domains in a horizontal gallery
- **Nizhalpadavi** — the national-level short film festival
- **The People** — the room, organised by craft rather than unverified names
- **The Mark** — the supplied logo in colour transforming into the crimson/bone dark-screen cut
- **Behind the Frame** — the unglamorous work that makes a frame possible
- **End Credits** — how to reach the Guild

**Reel 00 — The Reveal** is a custom 23-second brand ident between the hero and chapter one, with a play/pause deck, seek bar, stream jumps, fullscreen mode and an on-screen cue sheet.

The dedicated festival route is at **`/nizhalpadavi`**, with its own navigation, auditorium hero, edition archive, evening programme and entry information.

## Guild Portal (On-Duty)

The full-stack **On-Duty (OD) portal** lives under **`/login`** and **`/portal`**:

1. A student raises a self-only request, or a domain bearer / faculty / admin raises a group request picking students across domains.
2. Each student's **domain office bearer** approves the rows belonging to their domain (bearers cannot approve their own row). When every row is approved the request moves on automatically.
3. The **Faculty In-charge** (or admin) gives the final approval. Either a domain bearer or staff can flag an OD as essential — only flagged requests need the Principal's signature.
4. Staff print the official **On-Duty Request Form** at `/print/od/[id]` (A4, letterhead from `public/brand/od-letterhead.png`) and, after collecting the physical signature, record it in the portal.
5. Every transition raises in-app notifications. Members, requests, domains and the full OD register (with CSV export) live in the portal.

Roles: `MEMBER`, `BEARER` (domain office bearer), `FACULTY` (Faculty In-charge / staff coordinator), `ADMIN`.

### Data and local setup

- **Database:** Neon Postgres via Drizzle ORM (`db/schema.ts`, SQL migration in `drizzle/`). Set `DATABASE_URL` in `.env.local` (pulled from Vercel with `npx vercel env pull .env.local`).
- **Demo seed:** `npm run seed` fills the seven Guild domains (Photography, Videography, Video Editing, Hosting, Direction, VFX & Motion Graphics, Graphic Design) with clearly fake `@mg.test` accounts and six demo OD requests covering every workflow state. It is idempotent; `npm run seed -- --force` wipes portal tables and reseeds. Requires `SEED_DEMO_PASSWORD` (min 5 characters) in `.env.local`. Production starts empty unless seeded.
- **Auth today:** email + password (scrypt hashes, HTTP-only session cookies). Google OAuth (`@srishakthi.ac.in` for students, `@siet.ac.in` for staff), email delivery, signed-scan upload, self-service roster import and a public QR verification page are planned follow-ups.

Portal routes: `/login`, `/portal`, `/portal/requests`, `/portal/requests/new`, `/portal/requests/[id]`, `/portal/requests/[id]/edit`, `/portal/approvals`, `/portal/coordinator`, `/portal/records`, `/portal/records/export`, `/portal/notifications`, `/portal/profile`, `/portal/admin/members`, `/portal/admin/members/[id]`, `/portal/admin/domains`, `/print/od/[id]`.

The portal is not advertised publicly. Members reach it at `/portal` (which redirects to `/login`), and once signed in, a **Portal** link appears in the main site header and the Nizhalpadavi navigation for them only.

## Stack

- Next.js 16 (App Router, Turbopack) and React 19
- TypeScript and Tailwind CSS 4
- GSAP + ScrollTrigger and Lenis for the scroll system
- Framer Motion for component motion
- Lucide React icons
- Sharp and `@napi-rs/canvas` for the local media/ident pipeline
- Neon Postgres, Drizzle ORM and `postgres.js` for the Guild Portal

## Run locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

Useful checks:

```bash
npx tsc --noEmit
npm run lint
npm run build
```

The title sequence plays on every load or refresh of the home page. It is skipped for visitors who prefer reduced motion.

## Structure

```text
app/
  page.tsx                 homepage chapters
  nizhalpadavi/page.tsx    festival route
  layout.tsx               fonts, metadata, first-paint intro gate
  globals.css              design system and cinematic utilities
components/
  layout/                  intro, header, cursor, grain, scroll shell
  sections/                homepage chapters and Reel 00
  nizhalpadavi/            festival route sections
  ui/                      buttons, logo, reveals, parallax, marquees
content/                   site, chapter, team, film and festival data
lib/                       GSAP, hooks and shared helpers
public/brand/              official logo, lockups, favicons and colour source
public/media/              graded stills and Reel 00 encodes
scripts/                   reproducible media and reel render pipeline
```

## Brand and media notes

The official logo is used **as supplied** and is never redrawn or replaced. The site prepares transparent and dark-screen cuts of the same artwork:

- Colour source: red and navy transparent PNG (`public/brand/original/media-guild-logo.png`)
- Dark-screen cut: crimson and bone for the dark UI (`public/brand/media-guild-lockup-bone.png`)

The Mark chapter animates between the colour artwork on paper and the dark-screen cut with a soft-edged reveal rather than a slider.

Some stills on the site are **visual art direction**, not event documentation. The UI labels those images accordingly. Team names and portraits are withheld until the current roster and consent are confirmed; the People chapter is organised by craft. Festival facts are limited to public, verifiable information.

The reel render pipeline lives in `scripts/reel/`. Its 46 MB master file and generated caches are intentionally ignored by Git; the web encodes in `public/media/reel/` are committed.

## Deployment

The current production deployment is on Vercel:

```bash
npx vercel deploy --project media-guild-siet --prod
```

Set `NEXT_PUBLIC_SITE_URL` to the canonical public URL when deploying so metadata and Open Graph image URLs resolve absolutely.

## Credits

Built for Media Guild, SIET Coimbatore. Student production, 2026.
