# Benchmate — API Documentation

The backend is a **tRPC** API served by Next.js at `/api/trpc/<router>.<procedure>`
(handler: [`app/api/trpc/[trpc]/route.ts`](../app/api/trpc/[trpc]/route.ts)).
The front end calls it asynchronously through `@trpc/react-query` hooks.

- **Public** — no login needed.
- **Auth** — requires a Supabase session cookie; otherwise `UNAUTHORIZED`.
- **Auth (PI)** / **Auth (Student)** — also requires that role; otherwise `FORBIDDEN`.
- Inputs are validated with Zod ([`server/models/inputs.ts`](../server/models/inputs.ts)); invalid input → `BAD_REQUEST`.
- Dates are serialized with superjson and arrive as JS `Date` objects.

Shared shapes used below:

```ts
Topic    = { id: number, name: string }
LabRef   = { id: number, name: string, department: string }
Position = { id: number, labId: number, title: string, description: string,
             hoursPerWeek: number, compensation: "paid"|"credit"|"volunteer",
             isOpen: boolean, createdAt: Date }
Profile  = { id: string, name: string, role: "student"|"pi", department: string|null,
             classYear: string|null, bio: string|null, resumePath: string|null, createdAt: Date }
Application = { id: number, positionId: number, studentId: string, statement: string,
                resumePath: string|null, status: Status, piNote: string|null,
                createdAt: Date, updatedAt: Date }
Status   = "submitted"|"reviewing"|"interview"|"accepted"|"declined"|"withdrawn"
```

---

## `profiles`

| Procedure | Type | Access | Input | Output |
| --- | --- | --- | --- | --- |
| `profiles.me` | query | Public | none | `Profile \| null` (null when signed out) |
| `profiles.byId` | query | Public | `{ profileId: string }` | `Profile` without `resumePath`, plus `labs: Lab[]` |
| `profiles.create` | mutation | Auth | `{ name: string, role: "student"\|"pi" }` | `void` — called right after Supabase sign-up |
| `profiles.update` | mutation | Auth | `{ name: string, department?: string, classYear?: string, bio?: string }` | `void` |
| `profiles.setResume` | mutation | Auth | `{ resumePath: string \| null }` | `void` |

## `labs`

| Procedure | Type | Access | Input | Output |
| --- | --- | --- | --- | --- |
| `labs.list` | query | Public | none | `(Lab & { pi: {id, name}, openPositions: number })[]` |
| `labs.byId` | query | Public | `{ id: number }` | `Lab & { pi: {id, name, department, bio}, positions: (Position & { topics: Topic[] })[] }` |
| `labs.mine` | query | Auth (PI) | none | `(Lab & { positions: (Position & { topics: Topic[], applications: {id, status}[] })[] })[]` |
| `labs.create` | mutation | Auth (PI) | `{ name, department, summary: string, website?: url }` | `{ id: number }` |
| `labs.update` | mutation | Auth (PI, owner) | `{ id: number, name, department, summary, website? }` | `void` |
| `labs.remove` | mutation | Auth (PI, owner) | `{ id: number }` | `void` (cascades positions & applications) |

`Lab = { id, piId, name, department, summary, website: string|null, createdAt }`

## `positions`

| Procedure | Type | Access | Input | Output |
| --- | --- | --- | --- | --- |
| `positions.search` | query | Public | `{ query?: string, topicIds?: number[], compensation?: "paid"\|"credit"\|"volunteer", includeClosed?: boolean }` | `(Position & { lab: LabRef, topics: Topic[], applicantCount: number })[]` newest first |
| `positions.byId` | query | Public (extra data if signed in) | `{ id: number }` | `Position & { lab: Lab & { pi: {id, name} }, topics: Topic[], viewer: null \| { isOwner: boolean, bookmarked: boolean, application: Application \| null } }` |
| `positions.create` | mutation | Auth (PI, lab owner) | `{ labId: number, title, description: string, hoursPerWeek: 1–40, compensation, topics: string[] (≤8) }` | `{ id: number }` — unknown topics are created |
| `positions.update` | mutation | Auth (PI, owner) | `{ id: number, title, description, hoursPerWeek, compensation, topics: string[] }` | `void` |
| `positions.setOpen` | mutation | Auth (PI, owner) | `{ id: number, isOpen: boolean }` | `void` |
| `positions.remove` | mutation | Auth (PI, owner) | `{ id: number }` | `void` |
| `positions.toggleBookmark` | mutation | Auth | `{ id: number }` | `{ bookmarked: boolean }` |
| `positions.bookmarks` | query | Auth | none | `(Position & { lab: LabRef, topics: Topic[] })[]` |

## `topics`

| Procedure | Type | Access | Input | Output |
| --- | --- | --- | --- | --- |
| `topics.list` | query | Public | none | `{ id: number, name: string, openCount: number }[]` (only topics with open positions) |

## `applications`

| Procedure | Type | Access | Input | Output |
| --- | --- | --- | --- | --- |
| `applications.submit` | mutation | Auth (Student) | `{ positionId: number, statement: string (20–3000 chars) }` | `{ id: number }`. Errors: `BAD_REQUEST` if closed, `CONFLICT` if already applied. Re-applying after withdrawing is allowed. |
| `applications.mine` | query | Auth (Student) | none | `(Application & { position: { id, title, isOpen, lab: {id, name} } })[]` |
| `applications.withdraw` | mutation | Auth (Student, owner) | `{ id: number }` | `void` |
| `applications.forPosition` | query | Auth (PI, owner) | `{ id: number }` (position id) | `{ position: { id, title, isOpen, lab: Lab }, applications: (Application & { student: { id, name, department, classYear, bio } })[] }` |
| `applications.review` | mutation | Auth (PI, owner) | `{ id: number, status: Status except "withdrawn", piNote?: string }` | `void` |

## Example (raw HTTP)

```http
GET /api/trpc/positions.search?input={"json":{"query":"neuro","topicIds":[]}}

200 OK
{ "result": { "data": { "json": [ { "id": 3, "title": "Undergraduate RA – EEG", "hoursPerWeek": 10,
  "compensation": "paid", "isOpen": true, "lab": { "id": 1, "name": "Cognitive Signals Lab",
  "department": "Psychology & Neuroscience" }, "topics": [{ "id": 2, "name": "Neuroscience" }],
  "applicantCount": 4, ... } ] } } }
```
