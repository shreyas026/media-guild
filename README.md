# Media Guild — SIET

The official site for **Media Guild**, the student film and media collective of Sri Shakthi Institute of Engineering and Technology, Coimbatore — home of the **Nizhalpadavi Awards**.

**Live:** [media-guild-siet.vercel.app](https://media-guild-siet.vercel.app)

## What is here

A cinematic, eight-chapter single-page experience plus a dedicated festival route:

- **The Guild** — who the collective is
- **The Creed** — the standing order: follow your passion
- **The Work** — seven practice areas in a horizontal gallery
- **Nizhalpadavi** — the national-level short film festival
- **The People** — the room, organised by craft rather than unverified names
- **The Mark** — the supplied OG crest transforming into the bone/crimson Gen Z cut
- **Behind the Frame** — the unglamorous work that makes a frame possible
- **End Credits** — how to reach the Guild

**Reel 00 — The Reveal** is a custom 23-second brand ident between the hero and chapter one, with a play/pause deck, seek bar, stream jumps, fullscreen mode and an on-screen cue sheet.

The dedicated festival route is at **`/nizhalpadavi`**, with its own navigation, auditorium hero, edition archive, evening programme and entry information.

## Stack

- Next.js 16 (App Router, Turbopack) and React 19
- TypeScript and Tailwind CSS 4
- GSAP + ScrollTrigger and Lenis for the scroll system
- Framer Motion for component motion
- Lucide React icons
- Sharp and `@napi-rs/canvas` for the local media/ident pipeline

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

The title sequence plays once per session. Add `?intro=1` to replay it.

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
public/brand/              official crest, lockups, favicons and OG source
public/media/              graded stills and Reel 00 encodes
scripts/                   reproducible media and reel render pipeline
```

## Brand and media notes

The official crest is used **as supplied** and is never redrawn or replaced. The site prepares two transparent/dark-screen cuts of the same artwork:

- OG source: navy and crimson on paper (`public/brand/original/media-guild-logo.jpg`)
- Gen Z cut: bone and crimson for the dark screen (`public/brand/media-guild-lockup-bone.png`)

The Mark chapter animates between the two with a soft-edged reveal rather than a slider.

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
