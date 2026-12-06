# T & M Apartments — Website & Enquiry Management System

A conversion-focused, mobile-first hospitality website and owner dashboard for **T & M Apartments**, built with Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS v4, Supabase (hosted mode) / SQLite (zero-setup local mode), and Resend.

---

## Guiding principles (built into the product)

1. **No fabricated business facts.** There are no invented prices, star ratings, guest reviews, awards, founding stories, addresses, or phone numbers. Unconfirmed details render as clearly labelled placeholders (`previewMode: true`, `isPlaceholder: true`).
2. **"Price on enquiry" until rates are confirmed.** Sample listings ship with `nightlyRate: null`. Rates only display once an owner enters confirmed rates in `/admin/apartments`.
3. **Enquiries are never confirmed reservations.** Both the form consent checkbox and the confirmation receipt state explicitly that availability must be verified by the host before any booking is agreed. Known availability blocks are shown as **advisory** warnings; they never silently block a guest from enquiring.
4. **No online payments.** Guests never enter card details. Payment arrangements happen directly between the host and guest after confirmation.
5. **Honest media.** All bundled photos in `public/images/placeholders/` are flagged as placeholder photography in cards, detail galleries, lightboxes, and the admin media manager until replaced with real property photos.
6. **Secrets stay server-side.** `SUPABASE_SERVICE_ROLE_KEY`, `RESEND_API_KEY`, `AUTH_SECRET`, and admin credentials are never exposed via `NEXT_PUBLIC_*`.

---

## Tech stack

| Layer | Choice |
| --- | --- |
| Framework | Next.js `16.5.0` (App Router, Server Components, Server Actions, Turbopack) |
| UI | React `19.3`, Tailwind CSS `v4` (`@theme inline`), Lucide icons |
| Typography | Cormorant Garamond (display serif) + Manrope (body sans), self-hosted via `next/font/local` |
| Forms & validation | React Hook Form + Zod `v4` (shared client/server schemas) |
| Data | Repository pattern: **Supabase** when configured, otherwise **`node:sqlite`** (`data/local.db`) |
| Auth | Supabase Auth + `admin_users` / `ADMIN_EMAILS` allowlist, or local HMAC-SHA256 HttpOnly cookie session |
| Email | Resend (host alert + guest acknowledgement; safely skipped when unconfigured) |
| Testing | Vitest (35 unit/integration tests) + Playwright (desktop & Pixel 5 mobile E2E) |

**Runtime requirement:** Node.js **>= 22.12** (uses built-in `node:sqlite` for local mode and satisfies Vitest 5 / Next 16).

---

## Quick start (local, zero external accounts)

```bash
npm install
cp .env.example .env.local
```

Generate a session secret and set local admin credentials in `.env.local`:

```bash
node -e 'console.log(require("crypto").randomBytes(48).toString("base64url"))'
```

```dotenv
NEXT_PUBLIC_SITE_URL="http://localhost:3000"
ADMIN_EMAIL="owner@tmapartments.local"
ADMIN_PASSWORD="<choose a password of at least 12 characters>"
AUTH_SECRET="<paste at least 32 random characters>"
```

Then run:

```bash
npm run dev        # development server on 0.0.0.0:3000
# or
npm run build && npm run start   # production build on 0.0.0.0:3000
```

- **Public site:** `http://localhost:3000`
- **Admin dashboard:** `http://localhost:3000/admin` (deliberately **not linked** from any public navigation or footer, and served with `X-Robots-Tag: noindex, nofollow`).

Without Supabase keys, the app automatically creates and seeds `data/local.db` (WAL mode) with two sample apartments and nine flagged placeholder photos. `data/` and `.env.local` are gitignored.

---

## Routes

### Public (`src/app/(site)`)

| Path | Purpose |
| --- | --- |
| `/` | Hero + quick enquiry bar, featured apartments, amenities, "Why choose T & M", honest guest-experience expectations (no fake reviews), location/map panel, CTAs |
| `/accommodation` | Apartment list with guest-capacity filter; honest "Price on enquiry" display |
| `/accommodation/[slug]` | Photo gallery + keyboard lightbox, specs, features, amenities, cross-sell, sticky enquiry card + apartment-specific WhatsApp CTA |
| `/gallery` | Filterable gallery (`All spaces`, `Living & dining`, `Bedrooms`, `Kitchens`, `Bathrooms`, `Workspaces`, `Exterior & grounds`) with accessible keyboard lightbox |
| `/about` | Offering & suitability without invented history or awards |
| `/contact` | Click-to-call, contextual WhatsApp, email (only when configured), consent-gated lazy Google Maps embed + directions fallback, enquiry CTA |
| `/enquire` | Full validated booking enquiry form with live capacity cap and advisory availability check |
| `/enquire/confirmation?ref=…` | `noindex` receipt loaded server-side from the database; explicitly **not** a confirmed reservation; includes follow-up WhatsApp link |
| `/privacy` | Plain-language enquiry data & privacy notice |
| `/robots.txt`, `/sitemap.xml` | SEO foundations; `/admin`, `/api/`, and `/enquire/confirmation` disallowed |

### Admin (`src/app/admin`)

| Path | Purpose |
| --- | --- |
| `/admin/login` | Sign-in with safe `?next=` redirect validation |
| `/admin` | Overview stats, recent enquiries, dynamic pre-launch readiness checklist |
| `/admin/enquiries` | Search & status-filtered inbox (`new`, `contacted`, `quoted`, `confirmed`, `declined`, `closed`) |
| `/admin/enquiries/[id]` | Full guest request, status updates, internal notes, mailto / tel / guest `wa.me` reply links, conflict indicator |
| `/admin/apartments` | Listings overview (published/draft, featured, sort order) |
| `/admin/apartments/new`, `/admin/apartments/[id]` | Create/edit listing details, optional confirmed nightly rate, amenities, features, placeholder flag |
| `/admin/media` | Upload photos (JPEG/PNG/WebP/AVIF up to 8 MB, magic-byte verified), set alt text, cover photo, reorder, delete, toggle placeholder flag |
| `/admin/availability` | Add/remove owner maintenance or offline-booking blocks (start inclusive, end exclusive) |
| `/admin/settings` | Contact details, Maps links, check-in/out times, response note, preview-mode toggle |

### API (`src/app/api`)

| Endpoint | Behaviour |
| --- | --- |
| `POST /api/enquiries` | JSON only, 32 KB cap, honeypot + minimum fill time, Zod validation, 6 requests / 15 min / IP, 10-minute duplicate-enquiry dedupe |
| `GET /api/enquiries/availability` | Advisory block lookup for an apartment + date range (60 requests / min / IP) |
| `GET /uploads/[filename]` | Serves local-mode uploads by UUID filename with `X-Content-Type-Options: nosniff` and sandbox CSP |

> **Note on rate limiting:** the built-in fixed-window limiter is in-memory and suitable for local development or a single Node container. If deploying multiple serverless instances, back `src/lib/rate-limit.ts` with Upstash Redis or a Supabase RPC.

---

## Environment variables

See [`.env.example`](./.env.example) for the annotated template.

| Variable | Scope | Purpose |
| --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Public | Canonical origin for metadata, sitemap, JSON-LD |
| `NEXT_PUBLIC_WHATSAPP_NUMBER` / `NEXT_PUBLIC_PHONE_NUMBER` / `NEXT_PUBLIC_CONTACT_EMAIL` | Public | Optional initial contact fallbacks (leave blank until confirmed; `/admin/settings` overrides via DB) |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD` (≥12 chars), `AUTH_SECRET` (≥32 chars) | Server only | Local-mode admin login & HMAC session signing |
| `TM_DATA_DIR` (and optional `TM_SQLITE_PATH`) | Server only | Directory for local SQLite DB + uploads; mount a persistent disk here on single-container hosts |
| `PORT` | Server only | Optional listen port for `npm run start` (defaults to `3000`) |
| `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Public | Enable hosted Supabase mode (all three Supabase keys required) |
| `SUPABASE_SERVICE_ROLE_KEY` | **Server only** | Repository writes & Storage admin operations; bypasses RLS only after `assertAdmin()` |
| `SUPABASE_STORAGE_BUCKET` | Server only | Defaults to `property-images` |
| `ADMIN_EMAILS` | Server only | Optional comma-separated Supabase Auth email allowlist (in addition to `admin_users`) |
| `RESEND_API_KEY`, `EMAIL_FROM` | **Server only** | Transactional email via Resend (verified sender domain required) |
| `ENQUIRY_NOTIFICATION_EMAIL` | Server only | Host inbox for new-enquiry alerts (falls back to configured site email) |
| `RATE_LIMIT_BYPASS_TOKEN` | **Server only — LOCAL E2E ONLY** | ≥16-char secret header token used only by Playwright locally. **Never set in production.** |

---

## Switching from local SQLite to Supabase (when approved)

No external services have been purchased or provisioned. When you are ready to host:

1. Create a Supabase project.
2. In the Supabase SQL Editor, run `supabase/migrations/0001_initial_schema.sql` (creates tables, indexes, RLS policies, `public.is_admin()`, `admin_users`, and the `property-images` storage bucket policies).
3. Optionally run `supabase/seed.sql` to load the two sample placeholder listings, then replace them in `/admin`.
4. Create an owner user in **Supabase Auth → Users**, then grant admin access either by inserting their `auth.users.id` into `public.admin_users`:
   ```sql
   insert into public.admin_users (user_id, email)
   values ('<auth-user-uuid>', 'owner@yourdomain.com');
   ```
   or by setting `ADMIN_EMAILS="owner@yourdomain.com"` in server env.
5. Set `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, and `SUPABASE_SERVICE_ROLE_KEY` in your hosting provider's environment settings.

When all three Supabase keys are present, `getRepository()` (`src/lib/db/index.ts`) uses `SupabaseRepository`; public visitors get read-only access to published content via RLS, and every mutation verifies `assertAdmin()` server-side.

> Local SQLite data and local uploads in `data/` are **not** migrated automatically — re-enter real listings/settings and upload real photos in `/admin` once connected to Supabase.

---

## Email notifications (Resend)

Until `RESEND_API_KEY` + `EMAIL_FROM` are configured, enquiries are still saved to the dashboard and the server logs a single informational line (`saved to dashboard without email dispatch`).

Once configured (and `ENQUIRY_NOTIFICATION_EMAIL` or site email is set):
- **Host notification:** includes reference, apartment, dates, guests, contact preference, guest message, and a direct link to `/admin/enquiries/[id]`.
- **Guest acknowledgement:** includes the reference and stay summary and reiterates that the enquiry is **not yet a confirmed reservation**.
- **Dedupe:** an identical submission (same email, apartment, dates, guests, and normalised name) within 10 minutes returns the existing receipt without re-sending emails.

---

## Contextual WhatsApp integration

`src/lib/whatsapp.ts` normalises international numbers (8–15 digits, `wa.me` compatible) and builds pre-filled messages for four contexts:
- `general` — general availability question
- `apartment_info` — references the specific apartment name
- `reservation` — apartment name plus optional check-in, check-out, and guest count; explicitly notes it is an enquiry
- `enquiry_followup` — includes enquiry reference, apartment, dates, guests, and name

If the business WhatsApp number is not yet configured, buttons open an honest fallback dialog showing the prepared message with **Copy message** and **Request on WhatsApp** (which routes to `/enquire?preferredContact=whatsapp`) rather than a dead or fake link. Inside `/admin/enquiries/[id]`, **Reply on WhatsApp** targets the **guest's** number.

---

## Testing & verification

```bash
npm run verify     # typecheck + eslint + 35 Vitest tests + production build

# Individually:
npm run typecheck
npm run lint
npm run test
npm run test:e2e
```

### Unit & integration tests (`tests/unit/`)
Covers ISO date/slug/HTML/Maps-URL utilities, enquiry & admin Zod schemas (including RHF re-validation idempotence after server errors), WhatsApp URL/message builders, HMAC session tampering/expiry, rate limiting & bypass-token rules, reference generation, and the end-to-end enquiry service against a temporary SQLite database (capacity validation, advisory conflicts, 10-minute dedupe).

### Playwright E2E (`tests/e2e/`)
Runs on **Desktop Chrome** and **Pixel 5 mobile** (public journeys):
- Homepage honest pricing, no fabricated ratings, zero public `/admin` links
- Accommodation capacity filter, keyboard lightbox (`ArrowRight`, `Escape`), apartment-contextual WhatsApp fallback
- Booking enquiry empty-submit summary → server capacity error → successful submission → non-confirmation receipt → reload persistence
- Mobile navigation drawer initial focus, `Escape`, focus return, and navigation
- Unauthenticated `/admin` redirect
- Full admin journey: invalid login → sign-in → enquiry search → guest WhatsApp deep link → status/notes update → availability block add/conflict check/remove → apartment edit with public SSG on-demand revalidation & restore → website settings save/revalidation & restore → sign-out

Before running E2E locally, make sure the app is built and running (`npm run build && npm run start`). By default Playwright reuses a running server on port 3000 (or starts `npm run start` itself). If repeated local runs hit the anti-spam limits, set a local-only `RATE_LIMIT_BYPASS_TOKEN` (≥16 chars) in `.env.local` — Playwright reads `.env.local` and sends it automatically.

If your environment cannot download Playwright's bundled Chromium, point `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH=/path/to/chromium` and set `PLAYWRIGHT_SKIP_WEBSERVER=1` when a server is already running.

---

## Deploying to a public URL

By default this is a full-stack Next.js app (Server Actions, `/api/enquiries`, admin auth, database writes). It supports **three** deployment modes: full-stack Node with a persistent disk (Option A), Vercel + Supabase (Option B), or a static public brochure on GitHub Pages (Option C, automated via GitHub Actions).

### Option A — Single Node host with a persistent disk (simplest; keeps built-in SQLite, no Supabase needed)
Works on **Render** (Web Service + Persistent Disk), **Railway** (service + volume), **Fly.io**, or any VPS running Node ≥ 22.12:

1. Push/merge this branch to `main` and connect the GitHub repo as a Node web service.
2. Set **Build command:** `npm ci && npm run build` and **Start command:** `npm run start` (binds `0.0.0.0` and respects the host's `PORT`).
3. Attach a persistent disk/volume (e.g. mounted at `/var/data`) and set environment variables:
   - `TM_DATA_DIR="/var/data"`
   - `NEXT_PUBLIC_SITE_URL="https://<your-public-domain>"`
   - `ADMIN_EMAIL`, `ADMIN_PASSWORD` (≥12 chars), `AUTH_SECRET` (≥32 random chars: `node -e 'console.log(require("crypto").randomBytes(48).toString("base64url"))'`)
   - Optional: `RESEND_API_KEY`, `EMAIL_FROM`, `ENQUIRY_NOTIFICATION_EMAIL`
   - Leave `RATE_LIMIT_BYPASS_TOKEN` **unset** in production.
4. Deploy, then sign in at `https://<your-domain>/admin` to add real contact details and property photos.

### Option B — Vercel (serverless) + Supabase
Serverless filesystems are ephemeral/read-only, so local SQLite and local uploads **must not** be used on Vercel:

1. Create a free Supabase project, run `supabase/migrations/0001_initial_schema.sql` (and optionally `supabase/seed.sql`), and grant your Supabase Auth user admin access (`admin_users` row or `ADMIN_EMAILS`).
2. Import the GitHub repo into Vercel (Next.js is auto-detected; no custom build settings needed).
3. Add `NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `ADMIN_EMAILS`, and optional Resend keys in Vercel → Project → Environment Variables, then redeploy.

> For the full admin dashboard + stored enquiries (`/admin`, reference numbers, email notifications), use Option A or B — no API tokens need to be shared in chat.

### Option C — GitHub Pages (static public brochure via GitHub Actions)
Live at **`https://arabninja-hub.github.io/T-M-Appartments/`**. `.github/workflows/deploy-pages.yml` runs typecheck, ESLint, and unit tests on every push to `main`, then builds and deploys the static export (`npm run build:pages`) to GitHub Pages (`build_type: workflow`).

What the static build includes and intentionally omits:
- **Included:** all public pages (`/`, `/accommodation`, both apartment detail pages, `/gallery`, `/about`, `/contact`, `/enquire`, `/privacy`), self-hosted fonts & local placeholder photos under the `/T-M-Appartments` base path (via `src/lib/image-loader.ts`), canonical/OG/JSON-LD URLs, `robots.txt`, `sitemap.xml`, `.nojekyll`, and the branded `404.html`.
- **Omitted on static hosting:** `/admin`, `/api/*`, `/uploads/*`, Server Actions, and server-stored enquiry references. `scripts/build-pages.mjs` temporarily stashes those server-only routes during the export and always restores them in a `finally` block.
- **Honest enquiry handoff on Pages:** `EnquiryForm` still validates every field with Zod, then prepares a formatted stay request and offers **Send on WhatsApp**, **Send by Email**, and **Copy enquiry details** — explicitly stating that nothing has been transmitted or stored until the guest sends it in their own app. Quick-enquiry date pre-fill works client-side via `useSearchParams`.
- **Content updates on Pages:** apartment text/photos come from `src/lib/db/local/seed.ts` (built into a fresh throwaway seed DB at export time; your local `data/local.db` is never touched). Public contact overrides can be set in **GitHub → Settings → Secrets and variables → Actions → Variables** as `NEXT_PUBLIC_WHATSAPP_NUMBER`, `NEXT_PUBLIC_PHONE_NUMBER`, and `NEXT_PUBLIC_CONTACT_EMAIL` (re-run the workflow after changing them).
- **Local preview of the Pages build:** run `npm run build:pages` (outputs `./out`), then serve `out/` mounted at `/T-M-Appartments/`. Note `.next` is shared between modes, so run `npm run build` (or `npm run dev`) again before returning to full-stack mode.

---

## Pre-launch checklist (also shown live in `/admin`)

The public site displays a slim **Pre-launch preview** banner until every item below is confirmed in `/admin/settings` and `/admin/apartments` (then `previewMode` can be turned off):

- [ ] Confirm phone number, WhatsApp business number, and contact email
- [ ] Confirm full property address and Google Maps directions / embed URL (Home & Contact)
- [ ] Confirm check-in and check-out times and typical response-time note
- [ ] Replace all placeholder photos with real T & M Apartments photos + accurate alt text
- [ ] Verify each apartment's layout, bed configuration, max occupancy, amenities, and clear its "Sample listing" flag
- [ ] Decide whether to keep **Price on enquiry** or publish confirmed nightly rates
- [ ] Provision Supabase (for multi-instance/persistent hosted storage) and verify `admin_users`
- [ ] Verify a sending domain in Resend and test both host and guest emails
- [ ] Set `NEXT_PUBLIC_SITE_URL` to the live HTTPS domain, rotate `AUTH_SECRET`/admin password, and ensure `RATE_LIMIT_BYPASS_TOKEN` is **unset**
- [ ] Add the domain to Google Search Console and create/verify the Google Business Profile once the address is public

---

## Project structure

```text
src/
  app/
    (site)/            Public pages, robots, sitemap
    admin/             Unlinked, noindex owner dashboard (login + guarded (dashboard) group)
    api/               Enquiry submission, advisory availability, local upload serving
  components/
    ui/                Primitives: Modal (focus trap + restore), ImageLightbox, WhatsAppButton, Reveal, badges
    layout/            SiteHeader (desktop + accessible mobile drawer), SiteFooter
    home/ accommodation/ gallery/ contact/ enquiry/ admin/
  config/              Site defaults, navigation, 16-amenity catalog
  lib/
    auth/              Local HMAC sessions, Supabase admin identity, login/logout actions
    db/                DataRepository interface + Local (node:sqlite) & Supabase implementations
    enquiries/         Reference generator, dedupe/service layer, Resend notifications
    storage/           Magic-byte image validation + local/Supabase Storage upload
    validation/        Shared Zod schemas (enquiry + admin)
    admin/             Guarded Server Actions with on-demand revalidation
supabase/
  migrations/0001_initial_schema.sql
  seed.sql
tests/
  unit/                Vitest suites
  e2e/                 Playwright desktop + mobile journeys
```
