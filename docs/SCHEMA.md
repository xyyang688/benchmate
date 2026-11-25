# Benchmate — Database Schema

Postgres on Supabase, defined with Drizzle ORM in [`server/db/schema.ts`](../server/db/schema.ts).
Seven tables. Every table is accessed only from the server through tRPC (the Data API is not exposed).

```mermaid
erDiagram
  profiles ||--o{ labs : "runs (PI)"
  labs ||--o{ positions : posts
  positions ||--o{ position_topics : tagged
  topics ||--o{ position_topics : tags
  profiles ||--o{ applications : submits
  positions ||--o{ applications : receives
  profiles ||--o{ bookmarks : saves
  positions ||--o{ bookmarks : "saved by"
```

## Relationships

| Type | Tables | How |
| --- | --- | --- |
| Many-to-one | `labs` → `profiles` | `labs.pi_id` → `profiles.id` (a PI runs many labs) |
| Many-to-one | `positions` → `labs` | `positions.lab_id` → `labs.id` |
| Many-to-many | `positions` ↔ `topics` | junction `position_topics` |
| Many-to-many | `profiles` (students) ↔ `positions` | junction-with-data `applications` |
| Many-to-many | `profiles` ↔ `positions` | junction `bookmarks` |

## Enums

- `user_role`: `student` | `pi`
- `application_status`: `submitted` | `reviewing` | `interview` | `accepted` | `declined` | `withdrawn`

## Tables

### `profiles`
| Column | Type | Notes |
| --- | --- | --- |
| `id` | text | **PK**, equals Supabase `auth.users.id` |
| `name` | text | not null |
| `role` | user_role | not null |
| `department` | text | nullable (major for students) |
| `class_year` | text | nullable |
| `bio` | text | nullable |
| `resume_path` | text | nullable, path in the `resumes` storage bucket |
| `created_at` | timestamp | default `now()` |

### `labs`
| Column | Type | Notes |
| --- | --- | --- |
| `id` | serial | **PK** |
| `pi_id` | text | **FK → profiles.id**, on delete cascade |
| `name` | text | not null |
| `department` | text | not null |
| `summary` | text | not null |
| `website` | text | nullable |
| `created_at` | timestamp | default `now()` |

### `positions`
| Column | Type | Notes |
| --- | --- | --- |
| `id` | serial | **PK** |
| `lab_id` | integer | **FK → labs.id**, on delete cascade |
| `title` | text | not null |
| `description` | text | not null |
| `hours_per_week` | integer | not null |
| `compensation` | text | `paid` / `credit` / `volunteer` |
| `is_open` | boolean | default `true` |
| `created_at` | timestamp | default `now()` |

### `topics`
| Column | Type | Notes |
| --- | --- | --- |
| `id` | serial | **PK** |
| `name` | text | unique |

### `position_topics`
| Column | Type | Notes |
| --- | --- | --- |
| `position_id` | integer | **FK → positions.id**, cascade; composite **PK** |
| `topic_id` | integer | **FK → topics.id**, cascade; composite **PK** |

### `applications`
| Column | Type | Notes |
| --- | --- | --- |
| `id` | serial | **PK** |
| `position_id` | integer | **FK → positions.id**, cascade |
| `student_id` | text | **FK → profiles.id**, cascade |
| `statement` | text | not null |
| `resume_path` | text | nullable, snapshot of the student's resume at apply time |
| `status` | application_status | default `submitted` |
| `pi_note` | text | nullable, visible to the student |
| `created_at` / `updated_at` | timestamp | default `now()` |
| | | **UNIQUE** (`position_id`, `student_id`) |

### `bookmarks`
| Column | Type | Notes |
| --- | --- | --- |
| `profile_id` | text | **FK → profiles.id**, cascade; composite **PK** |
| `position_id` | integer | **FK → positions.id**, cascade; composite **PK** |
| `created_at` | timestamp | default `now()` |

## Storage

Bucket `resumes` (public read, PDF only, 5 MB). Users can upload/delete only under `resumes/<their user id>/`. See [`supabase/setup.sql`](../supabase/setup.sql).
