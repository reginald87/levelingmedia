# LEVELING MEDIA — Website & CMS

The official LEVELING MEDIA studio website: a multi-page, full-stack product with
a complete content management system. Every piece of copy, the production slate,
project detail pages, leadership, navigation and site settings are managed from
the CMS at `/admin`.

The original cinematic design (gold-on-black, intro ident, brand emblem) is
preserved and extended with a full-screen project carousel, scroll-reveal motion,
parallax, a scroll-progress bar, film grain, a marquee band and page transitions.
The original stylesheet is reused as `src/app/globals.css`; the multi-page and
motion layer lives in `src/app/site-pages.css`.

## Pages

| Route                    | Purpose                                                     |
| ------------------------ | ---------------------------------------------------------- |
| `/`                      | Home — full-screen carousel, studio teaser, manifesto, slate, approach, leadership, CTA |
| `/studio`                | About / studio identity, vision and creative belief        |
| `/productions`           | The full production slate                                  |
| `/productions/[slug]`    | Project detail (poster, status, synopsis, credits, video, announcements) |
| `/approach`              | The three studio principles                                |
| `/leadership`            | The co-founders                                            |
| `/leadership/[slug]`     | Individual founder profile (biography, portrait, other founders) |
| `/news`                  | Studio announcements and production updates                 |
| `/news/[slug]`           | Individual news article                                     |
| `/videos`                | Official trailers and video library (Coming Soon until assets are published) |
| `/partnerships`          | Partnership collaboration and enquiry form                  |
| `/contact`               | Typed studio enquiries (business, partnerships, distribution, press, general) |
| `/admin`                 | CMS (dashboard, inbox, content, productions, news, videos, settings) |


## Stack

| Concern    | Technology                                                        |
| ---------- | ----------------------------------------------------------------- |
| Framework  | Next.js 16 (App Router, Server Actions), React 19, TypeScript     |
| Database   | Turso/libSQL (hosted SQLite) or MySQL 8 in production · SQLite in development |
| ORM        | Prisma 6                                                          |
| CMS auth   | Email + password (bcrypt), signed HttpOnly JWT session (`jose`)   |
| Styling    | Original custom CSS (public site) + dedicated admin stylesheet    |

## Requirements

- Node.js 20+ (22 recommended)
- MySQL 8 for production

---

## Quick start — development (SQLite)

```bash
npm install          # install dependencies
# .env is already present for local development; for a fresh clone:
#   copy .env.example -> .env  and set AUTH_SECRET
npm run db:setup     # generate client, create SQLite DB, seed content + admin
npm run dev
```

- Website: <http://localhost:3000>
- CMS: <http://localhost:3000/admin>

Default admin credentials (from `.env`):

```
email:    admin@levelingmedia.com
password: ChangeMe123!
```

**Change these before deploying.** `npm run db:seed` creates/updates the admin
user from `ADMIN_EMAIL` / `ADMIN_PASSWORD` and only seeds content lists when they
are empty, so it is safe to re-run.

The SQLite database lives at `prisma/dev.db`. If you have an older local
database and `db:setup` reports a schema conflict, run `npm run db:reset` to
rebuild it from the current schema and reseed.

---

## Scripts

| Script                | What it does                                                        |
| --------------------- | ------------------------------------------------------------------- |
| `npm run dev`         | Generate the SQLite client and start the dev server                 |
| `npm run build`       | Generate the client for the current `DATABASE_URL` and build        |
| `npm run start`       | Start the production server (after `build`)                         |
| `npm run typecheck`   | Run `tsc --noEmit`                                                  |
| `npm run db:setup`    | Generate + push SQLite schema + seed (development)                  |
| `npm run db:reset`    | Force-reset the dev database, then regenerate and seed              |
| `npm run db:generate:dev` / `db:generate:prod` | Generate client for SQLite / MySQL         |
| `npm run db:push:dev` / `db:push:prod`         | Push schema to SQLite / MySQL              |
| `npm run db:seed`     | Seed content and the admin user                                     |

`scripts/generate-prisma.mjs` inspects `DATABASE_URL` and automatically picks the
SQLite schema (`prisma/schema.sqlite.prisma`) or the MySQL schema
(`prisma/schema.prisma`). `dev` and `build` both use it.

---

## Content model (managed in the CMS)

| CMS section      | Model            | Controls                                                        |
| ---------------- | ---------------- | --------------------------------------------------------------- |
| Site settings    | `SiteSettings`   | Studio name, logo, tagline, SEO meta, intro video + timing, footer, enquiry notification email |
| Page content     | `Section`        | Per-page content blocks, keyed by page (e.g. `home.hero`, `studio.story`, `contact.hero`) |
| Productions      | `Project`        | Slate/detail pages: status lifecycle, poster, hero image, genres, synopsis, credits, cast/key crew, gallery, featured flag |
| News             | `Article`        | Studio announcements / production updates (slug, category, cover image, body, project link, publish date) |
| Videos           | `Video`          | Official trailers, teasers, BTS, announcements (video/embed URL, thumbnail, project link) |
| Principles       | `Principle`      | The numbered "Our Approach" list                                |
| Founders         | `Founder`        | Leadership cards and profile pages (slug, index, name, role, monogram, biography, portrait, order) |
| Navigation       | `NavLink`        | Header links, including the gold call-to-action link            |
| Contact details  | `ContactDetail`  | Structured email / phone / address / social entries             |
| Contact inbox    | `ContactSubmission` | Typed enquiries (business/partnership/distribution/press/general), stored in CMS |
| Users            | `User`           | CMS administrators (email + bcrypt password)                    |

**Page content is page-scoped.** Section keys are prefixed by page: home uses
`home.hero`, `home.studio`, `home.manifesto`, `home.productions`,
`home.approach`, `home.leadership`, `home.collab`; the studio page uses
`studio.hero`, `studio.story`, `studio.belief`; the remaining pages use
`productions.hero`, `approach.hero`, `leadership.hero` and `contact.hero`.

**Gallery format:** one image per line, `url | alt text` (the alt is optional).
The home carousel uses a project's hero image, then its first gallery image, then
the themed cinematic gradient. Project detail pages use the same hero-image
fallback.

**Home carousel:** the studio ident is the first slide; featured productions fill
the remaining vertical-rail slides. Autoplay pauses on hover, focus, hidden tab,
user pause and while the intro is on screen, and honours `prefers-reduced-motion`.
Arrow keys, Home/End, swipe and the vertical rail all change slides.

**HTML fields:** section `heading` and `body` accept HTML (`<br>`, `<em>`, `<p>`,
links). Manifesto, belief and collaboration bodies are plain text (a single
paragraph). Only trusted studio staff can edit content.

Contact enquiries are stored in the database and appear in **CMS → Inbox**, where
they can be marked read, archived or deleted and replied to by email.

The intro ident is shown once per browser session (cookie `lm_intro_seen`).

Changes are saved via Server Actions and appear on the public site immediately.

---

## Production - MySQL (VPS/persistent disk)

1. Create a `utf8mb4` database:

   ```sql
   CREATE DATABASE leveling_media
     CHARACTER SET utf8mb4
     COLLATE utf8mb4_unicode_ci;
   ```

2. Set required environment variables on the host:

   ```env
   NODE_ENV="production"
   NEXT_PUBLIC_SITE_URL="https://your-domain.com"
   DATABASE_URL="mysql://USER:PASSWORD@HOST:3306/leveling_media"
   AUTH_SECRET="<long random string>"   # required in production
   ADMIN_EMAIL="you@levelingmedia.com"
   ADMIN_PASSWORD="<strong password>"
   # Optional notifications:
   # RESEND_API_KEY="re_..."
   # CONTACT_FROM_EMAIL="LEVELING MEDIA <studio@your-domain.com>"
   # CONTACT_NOTIFICATION_EMAIL="studio@your-domain.com"
   ```

3. First deploy:

   ```bash
   npm ci
   npm run db:push:prod
   npm run db:seed
   npm run build
   npm run start
   ```

4. Checklist:
   - Serve over HTTPS (session cookie is `Secure` in production).
   - Set a strong `AUTH_SECRET` and change default admin credentials.
   - Keep `public/uploads` on a persistent volume and back it up.
   - Back up MySQL regularly.
   - Verify admin auth, CMS saves, uploads, contact inbox, privacy/terms, robots/sitemap before go-live.

### Database schema files

Prisma cannot switch a datasource provider from an environment variable, so the
project keeps two schema files with identical models:

- `prisma/schema.prisma` — **MySQL** (canonical, uses native text/varchar types)
- `prisma/schema.sqlite.prisma` — **SQLite** (development mirror, no native types)

When you change a model, update **both** files. The generation script chooses the
correct one based on `DATABASE_URL`.

> This project uses `prisma db push` (no migration history). For a team
> workflow you can adopt `prisma migrate` against the MySQL schema instead.

---

## Production — Turso / libSQL (Vercel)

Vercel's serverless filesystem is read-only and ephemeral, so a local SQLite
file cannot be used there. Instead, use **Turso** (hosted SQLite / libSQL),
which keeps the SQLite schema and uses Prisma's libSQL driver adapter.

1. Create a database and token with the Turso CLI:

   ```bash
   turso db create leveling-media
   turso db show leveling-media --url        # -> libsql://... (TURSO_DATABASE_URL)
   turso db tokens create leveling-media     # -> token (TURSO_AUTH_TOKEN)
   ```

2. Apply the schema and seed from your machine (add both values to `.env`):

   ```bash
   npm run db:push:turso    # applies prisma/schema.sqlite.prisma to Turso
   npm run db:seed          # creates the admin user + starter content
   ```

3. On Vercel, import the GitHub repo and set these Environment Variables:

   ```env
   DATABASE_URL="libsql://your-db-name.turso.io"
   TURSO_AUTH_TOKEN="ey..."
   AUTH_SECRET="<long random string>"
   ADMIN_EMAIL="you@levelingmedia.com"
   ADMIN_PASSWORD="<strong password>"
   ```

   `scripts/generate-prisma.mjs` selects the SQLite schema for `libsql://`
   URLs, and `src/lib/create-prisma.ts` attaches the libSQL adapter.

> **Media uploads** go to S3-compatible object storage when `S3_BUCKET` and
> credentials are set (see "Uploads" below); otherwise they fall back to
> `public/uploads`, which does not persist on Vercel.

---

## Project structure

```
prisma/
  schema.prisma            MySQL schema (production)
  schema.sqlite.prisma     SQLite schema (development)
  seed.ts                  Admin user + starter content
scripts/
  generate-prisma.mjs      Env-aware Prisma client generation
public/assets/             Logo files served by the site
src/
  app/
    layout.tsx             Root layout, fonts, dynamic SEO metadata
    globals.css            Original site stylesheet
    site-extras.css        CMS-driven styling additions
    site-pages.css         Multi-page layout + cinematic motion layer
    (site)/
      layout.tsx           Shared chrome: intro, header, transitions, motion, footer
      page.tsx             Home
      studio/              The studio page
      productions/         Slate + /[slug] detail pages
       approach/            Approach page
       leadership/          Leadership page + /[slug] founder profiles
       contact/             Contact page + enquiry form
    admin/
      login/               CMS sign-in
      (dashboard)/         Protected CMS: dashboard, inbox, all editors
      admin.css            CMS interface styles
  components/
    site/                  Intro, header, footer, hero carousel, sections, motion, contact form
    admin/                 CMS nav + form primitives
  lib/
    prisma.ts              Prisma client singleton
    auth.ts                Session create/verify helpers
    actions.ts             Server Actions (auth, content, contact, inbox)
    content.ts             Public content queries (incl. project-by-slug)
    section-config.ts      Page-grouped section keys/labels for the CMS
legacy/                    The original static HTML/CSS/JS site (reference only)
```

---

## Uploads — S3-compatible storage

CMS media uploads (logo, intro video, project posters/heroes/galleries, news
covers, video files/thumbnails, founder portraits) use S3-compatible object
storage when configured, and fall back to `public/uploads` otherwise. This works
with AWS S3, Cloudflare R2, Backblaze B2, DigitalOcean Spaces and MinIO.

Set these environment variables (e.g. in Vercel) to enable remote storage:

```env
S3_BUCKET="leveling-media"
S3_REGION="auto"                    # R2: "auto"; AWS: e.g. "us-east-1"
S3_ACCESS_KEY_ID="..."
S3_SECRET_ACCESS_KEY="..."
S3_ENDPOINT="https://<accountid>.r2.cloudflarestorage.com"  # omit for AWS S3
S3_PUBLIC_BASE_URL="https://cdn.example.com"                # public URL prefix
S3_FORCE_PATH_STYLE="false"         # "true" for MinIO / path-style buckets
```

`S3_PUBLIC_BASE_URL` is the prefix used to build the URL stored on each record,
so it must be publicly readable (an R2 public bucket/domain, a Spaces CDN
endpoint, or a public S3 bucket). Uploaded objects are cached immutably for one
year.

> On Vercel, Server Action request bodies are capped (~4.5 MB), so very large
> videos cannot be uploaded through the CMS. Use the record's **Video URL** /
> **Image URL** fields to paste links to assets already in object storage.

---

## Design notes

- `legacy/` contains the original static build for reference; it is not served.
- Logo files live in `public/assets/` and can be swapped via **Site settings →
  Logo URL** (use a path like `/assets/...` or an absolute URL).
- For user-uploaded media in production, configure S3-compatible storage (see
  **Uploads** above). Local-filesystem uploads are not persisted on most
  serverless hosts.
