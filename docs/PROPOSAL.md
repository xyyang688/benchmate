# Benchmate — Project Idea

**Summary.** Benchmate is a two-sided web app that matches undergraduate students with
faculty research labs. PIs register their lab and post research positions; students search
positions by topic, hours and compensation, apply with a short statement and their resume,
and track every application's status in one place. PIs review applicants in a simple pipeline
(submitted → reviewing → interview → accepted/declined) and can leave notes the student sees.

## Main features

| # | Feature | Description | User | Purpose |
| --- | --- | --- | --- | --- |
| 1 | Accounts with roles | Sign up as a *student* or a *PI*; the UI and API change by role. | Everyone | Each side sees only the tools and data that apply to them. |
| 2 | Lab & position posting | PIs create labs and post positions with hours, compensation and topic tags; open/close and edit them. | PI | One central place to advertise openings instead of mass emails. |
| 3 | Search & filter board | Keyword search plus topic and compensation filters over all open positions; lab directory. | Student (also public visitors) | Discover labs that match their interests without knowing whom to email. |
| 4 | Apply with resume | Students upload a PDF resume to their profile once; it is attached when they apply with a statement. | Student | Low-friction, consistent applications. |
| 5 | Application tracking | Student dashboard shows each application on a step-by-step progress tracker (submitted → under review → interview → accepted); withdraw any time. | Student | Know where every application stands. |
| 6 | Applicant review pipeline | PI sees all applicants per position, filters by stage, opens resumes, moves them through stages and leaves notes. | PI | Evaluate candidates efficiently. |
| 7 | Bookmarks | Save positions to compare later. | Student | Shortlist before applying. |

## Backend mapping

- **Database (Supabase Postgres + Drizzle):** profiles, labs, positions, topics, position_topics,
  applications, bookmarks — used by features 1–7. See [SCHEMA.md](SCHEMA.md).
- **Authentication (Supabase Auth, email/password):** sign-up/login; the session cookie is read in the
  tRPC context, and protected procedures check login, role (student vs PI) and ownership (a PI can only
  edit/review their own labs' positions).
- **Storage (Supabase Storage):** `resumes` bucket for PDF resumes (feature 4); each user may write only
  inside their own folder.
- **API (tRPC via Next.js route handler):** every feature goes through typed procedures. See [API.md](API.md).
