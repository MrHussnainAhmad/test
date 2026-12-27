# NSCT 2027 Personal Study Dashboard

Lightweight Next.js (App Router, TypeScript, Tailwind CSS) study dashboard for **HEC NSCT 2027 (BS Computer Science — Paper Code `CS`)**. Built strictly from the official HEC NSCT 2027 *Framework, Design and Specification* PDF with persistent MongoDB Atlas progress tracking, instant optimistic UI, and verified short YouTube revision videos.

See [docs/HEC_NSCT_2027_VERIFICATION_REPORT.md](docs/HEC_NSCT_2027_VERIFICATION_REPORT.md) for the complete official syllabus verification report.

## Official Structure Tracked

- **Section I — Computing Core (75% of Part A):** 10 courses × 10% of Section I (**7.5% of Part A** each)
- **Section II — BS Computer Science Domain Core (25% of Part A):** 3 courses × 33.33% of Section II (**8.33% of Part A** each)
- **Part B — Prompt-Writing Task (30 min · 100 marks):** Tracked **independently** from the 13 technical subjects (C1–C5 analytic rubric).

## No Authentication Notice

This dashboard intentionally has **no login, user accounts, or authentication** so it opens straight into your personal checklist.

> **Important:** Because there is no authentication, a publicly deployed URL is **not private** — anyone with the URL can view or modify progress unless you add access restrictions at your hosting platform level (e.g., Vercel Deployment Protection). Never commit `.env.local` or expose `MONGODB_URI`.

## Local Setup

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Configure MongoDB Atlas (`.env.local`):**
   Copy `.env.example` to `.env.local` and replace `<db_password>` with your MongoDB Atlas password:
   ```env
   MONGODB_URI=mongodb+srv://workwithhussnainahmad_db_user:<db_password>@cluster0.eeqna7d.mongodb.net/nsct2027?retryWrites=true&w=majority&appName=Cluster0
   MONGODB_DB_NAME=nsct2027
   ```
   Database `nsct2027` uses 4 indexed collections: `subjects`, `topics`, `videos`, and `progress`.

3. **Seed catalog collections (safe & idempotent — preserves `progress`):**
   ```bash
   npm run seed
   ```

4. **Run the app:**
   ```bash
   npm run dev
   ```

## Scripts

- `npm run dev` — Start development server
- `npm run build` — Production build
- `npm run start` — Start production server
- `npm run seed` — Seed/sync `subjects`, `topics`, and `videos` into `nsct2027`
- `npm run verify:syllabus` — Audit subject counts, weights, unique `topicId`s, and YouTube video records
- `npm run test:db` — Test seed/coalescing/scope logic (and live Atlas persistence when `.env.local` is configured)

## Architecture Highlights

- **Optimistic UI:** Checkboxes and progress bars update instantaneously (0ms perceived latency). Writes coalesce per `topicId` and flush in small batches to `PATCH /api/progress`, with `keepalive` flushing on tab hide/close and automatic per-topic rollback on network errors.
- **Lazy Video Metadata:** Pages never embed hundreds of iframes. Each topic links directly to its verified YouTube revision video (`target="_blank"`), and full metadata (channel, duration, summary) loads on demand from `GET /api/videos/[topicId]` with client caching.
- **Server-Only DB Access:** MongoDB credentials stay strictly server-side (`src/lib/mongodb.ts` uses `import "server-only"`).
