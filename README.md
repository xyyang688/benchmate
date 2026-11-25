# Benchmate

Benchmate matches undergraduate students with research labs. PIs post positions;
students search, apply with a resume, and track their applications. COMP 426 final project.

**Stack:** Next.js 16 (App Router) · tRPC · Drizzle ORM · Supabase (Postgres, Auth, Storage) · Tailwind CSS · deployed on Vercel.

- Project idea and features: [docs/PROPOSAL.md](docs/PROPOSAL.md)
- Database schema: [docs/SCHEMA.md](docs/SCHEMA.md)
- API documentation: [docs/API.md](docs/API.md)

## Local setup

1. **Create a Supabase project** (Free). Under the project settings, keep **Data API** on but turn off
   **Automatically expose new tables** (all DB access goes through the server).
2. **Authentication → Sign In / Providers → Email:** enable email/password and turn **Confirm email** off.
3. `cp .env.example .env` and fill in:
   - `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` — Project Settings → API
   - `DATABASE_URL` — **Connect** → Transaction pooler (port 6543). URL-encode special characters in the password.
4. Install and create tables:
   ```bash
   npm install
   npx drizzle-kit push
   ```
5. Run [`supabase/setup.sql`](supabase/setup.sql) in the Supabase **SQL Editor** (creates the `resumes` bucket and its policies).
6. `npm run dev` → http://localhost:3000

## Demo checklist

1. Sign up as a **PI** → register a lab → post 2 positions with topics.
2. In a private window, sign up as a **student** → upload a PDF resume on Profile.
3. Explore → filter by topic → open a position → Save, then Apply.
4. As the PI: My desk → Review → open the resume, move the student to *interview*, add a note.
5. As the student: My desk shows the progress rail and the PI note.
6. PI closes the position → it disappears from Explore.

## Deploying to Vercel

Push to GitHub, import the repo in Vercel (framework: Next.js), add the three variables from `.env`,
and deploy. `vercel.json` builds with webpack like A05.

## Project structure

| Path | What it is |
| --- | --- |
| `app/` | Pages: `/`, `/explore`, `/positions/[id]`, `/labs`, `/labs/[id]`, `/profile`, `/dashboard/...`, `/login`, `/signup` |
| `app/api/trpc/[trpc]/route.ts` | tRPC HTTP endpoint |
| `server/api/routers/` | Procedures: `profiles`, `labs`, `positions`, `topics`, `applications` |
| `server/api/helpers.ts` | Role and ownership checks |
| `server/db/schema.ts`, `relations.ts` | Drizzle tables and relations |
| `server/models/inputs.ts` | Zod input validation |
| `components/` | Header, shared UI pieces, position form, shadcn/ui primitives |
| `utils/supabase/` | Supabase clients, auth guard, resume storage helpers |
