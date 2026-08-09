# AsceLearn

Africa's knowledge, taught by Africans — a course marketplace with three separate portals:

- **Students** — browse courses, enroll, track progress, earn certificates
- **Instructors** — apply with country + credentials, get verified, build and submit courses
- **Admins** — approve/reject instructor applications and course submissions before anything goes public

Built with **Next.js 14 (App Router)**, **PostgreSQL via Prisma**, **NextAuth** (credentials + bcrypt password hashing), and **Tailwind CSS**. Fully responsive from mobile to desktop.

This has been built and verified end-to-end against a real Postgres database in development — migrations, seeding, login, role-based access, instructor verification, course approval, and student enrollment were all tested against live data, not just assumed to work.

---

## 1. Local setup

```bash
npm install
cp .env.example .env
# edit .env and fill in DATABASE_URL (see section 2), NEXTAUTH_SECRET, NEXTAUTH_URL
npx prisma migrate dev      # creates tables
npm run db:seed             # populates demo data (see section 4)
npm run dev                 # http://localhost:3000
```

## 2. Setting up Railway Postgres

1. Go to [railway.app](https://railway.app) → **New Project** → **Provision PostgreSQL**.
2. Click the Postgres service → **Connect** tab → copy the **Postgres Connection URL**. It looks like:
   ```
   postgresql://postgres:PASSWORD@HOST.railway.app:PORT/railway
   ```
3. Paste it into `.env` as `DATABASE_URL`. Append `?sslmode=require` if Railway doesn't already include it.
4. Run the migration against it:
   ```bash
   npx prisma migrate deploy
   npm run db:seed
   ```

**What gets added to your database** — running the two commands above will:
- Create every table defined in `prisma/schema.prisma` (`User`, `Course`, `Outcome`, `Week`, `Lesson`, `Enrollment`) via the migration in `prisma/migrations/`.
- Seed it with:
  - 1 admin account
  - 8 verified instructors, each with 1 approved course (real African-context course content)
  - 1 pending instructor + 1 pending course (so your admin queue isn't empty on first login)
  - 1 demo student account

You don't need to manually create any tables or write any SQL — Prisma handles the schema, and `npm run db:seed` handles the data. If you ever change `prisma/schema.prisma`, run `npx prisma migrate dev --name <describe-the-change>` locally to generate a new migration file, commit it, and it will apply to Railway automatically via the GitHub Action described in section 5 below.

### Demo login credentials (from the seed script)
| Role | Email | Password |
|---|---|---|
| Admin | `admin@ascelearn.africa` | `admin123` |
| Verified instructor | `amara@ascelearn.africa` | `instructor123` |
| Pending instructor | `ngozi@example.com` | `demo1234` |
| Student | `student@example.com` | `student123` |

**Change these passwords (or delete these accounts) before going live.**

## 3. Deploying to Vercel

1. Push this repo to GitHub (see section 6).
2. In Vercel: **Add New Project** → import the GitHub repo.
3. Under **Environment Variables**, add:
   | Key | Value |
   |---|---|
   | `DATABASE_URL` | your Railway Postgres connection string |
   | `NEXTAUTH_SECRET` | generate with `openssl rand -base64 32` |
   | `NEXTAUTH_URL` | your production URL, e.g. `https://ascelearn.vercel.app` |
4. Deploy. Vercel will run `npm install` (which runs `prisma generate` automatically via the `postinstall` script) and `npm run build`.
5. After the first deploy, run the migration + seed against production once from your machine (with `DATABASE_URL` pointed at Railway):
   ```bash
   npx prisma migrate deploy
   npm run db:seed
   ```

From then on, every push to `main` auto-deploys via Vercel's GitHub integration — no extra config needed.

## 4. Database schema at a glance

```
User          — role (STUDENT/INSTRUCTOR/ADMIN), verificationStatus, country, expertise, bio
Course        — status (PENDING/APPROVED/REJECTED), category, level, price, country
Outcome       — "what you'll learn" bullet points, belongs to a Course
Week          — syllabus week, belongs to a Course
Lesson        — belongs to a Week
Enrollment    — links a student to a course, tracks progress %
```
Full definitions live in `prisma/schema.prisma`.

## 4b. Automated tests

```bash
npm test
```

Runs the unit test suite (`lib/__tests__/`) covering the pure business-logic
functions that don't need a database: quiz grading, coupon validation, the
$50 price cap (including the exact "attempted $9999, clamped to $50" scenario
and an admin-misconfiguration variant), and instructor payout balance math.

This intentionally does not cover every server action end-to-end — those were
verified manually against a real Postgres instance during development (see
the commit history for what was tested and how). The unit suite protects the
underlying business logic from silently regressing; it's not a substitute for
integration testing before a major change.

## 5. CI/CD

Two GitHub Actions workflows are included in `.github/workflows/`:

- **`ci.yml`** — runs on every push/PR to `main`: installs deps, runs the unit test suite, lints, and builds. Uses a placeholder `DATABASE_URL` since the build never queries the database directly (all data-fetching pages are marked `dynamic = "force-dynamic"`, so they run at request time, not build time).
- **`db-migrate.yml`** — runs when you push changes to `prisma/schema.prisma` or `prisma/migrations/`, and deploys them to your real Railway database via `prisma migrate deploy`. **Requires a `DATABASE_URL` repo secret** (Settings → Secrets and variables → Actions → New repository secret).

Vercel handles the actual app deployment automatically once the GitHub repo is connected — it doesn't need a custom Action.

## 6. Pushing this to GitHub

```bash
git remote add origin https://github.com/<your-username>/ascelearn.git
git branch -M main
git push -u origin main
```

Then connect the repo in Vercel and add the `DATABASE_URL` secret in GitHub (for the migration workflow) as described above.

## 7. Security notes — what's real here and what still needs attention

**Real in this build:**
- Passwords are hashed with bcrypt, never stored in plain text
- Sessions are signed JWTs (NextAuth), not readable/forgeable client-side
- Role-based route protection is enforced server-side in `middleware.ts`, not just hidden in the UI
- Every server action (`actions/*.ts`) re-checks the session and role before touching the database — a user can't fake a role by editing client-side state
- A course cannot appear in the public catalog, and an instructor cannot publish, without passing through the admin queue

**Still needed before handling real users/payments:**
- **Payments** — the checkout flow is simulated. Integrate a real processor (e.g. Stripe) server-side; never handle card data directly on your own server.
- **Credential verification** — admins currently approve instructors based on submitted text. Consider requiring document upload (e.g. via Vercel Blob or S3) and a real review process.
- **Rate limiting & abuse protection** — add rate limiting on `/api/auth` and the registration action (e.g. Upstash Ratelimit) to prevent brute-force and spam signups.
- **Email verification** — accounts currently activate immediately on signup with no email confirmation step.
- **HTTPS everywhere** — Vercel provides this automatically in production; just make sure `NEXTAUTH_URL` uses `https://`.

## 8. Project structure

```
app/                    Next.js App Router pages
  courses/              catalog + course detail
  student/dashboard/    student portal
  instructor/           instructor portal (dashboard, course creation)
  admin/                admin review queue
  login/, signup/       auth pages
  api/auth/             NextAuth route handler
actions/                Server Actions (mutations): auth, courses, admin
components/             Shared UI (navbar, cards, form fields)
lib/                    Prisma client, NextAuth config, constants
prisma/                 schema.prisma, migrations, seed.ts
middleware.ts           Role-based route protection
```
