# Workspace — Backend

The API and background workers for [Workspace](../README.md). It handles authentication, Gmail connections, real-time email sync, and the AI pipeline that classifies emails, extracts notes and reminders, and writes reply drafts that wait for the user's approval.

---

## Table of contents

- [Tech stack](#tech-stack)
- [Architecture](#architecture)
- [Email processing pipeline](#email-processing-pipeline)
- [Project structure](#project-structure)
- [Getting started](#getting-started)
- [Environment variables](#environment-variables)
- [Scripts](#scripts)
- [API reference](#api-reference)
- [Data model](#data-model)
- [Further documentation](#further-documentation)

---

## Tech stack

| Concern | Technology |
|---------|------------|
| Runtime | **Node.js** + **TypeScript** (ES modules, run with `tsx`) |
| Web framework | **Express 5** (`cors`, `cookie-parser`, `express-session`) |
| Database | **PostgreSQL** via **Prisma 7** (`@prisma/adapter-pg`) |
| Cache | **Redis** (`ioredis`) |
| Background jobs & workflows | **Inngest** (durable steps, `waitForEvent` for human approval) |
| Object storage | **MinIO** (S3-compatible) via `@aws-sdk/client-s3` |
| Auth | JWT access + refresh tokens, `bcrypt` password hashing, Google OAuth (`google-auth-library`) |
| Gmail | `googleapis` + Gmail watch / Google Cloud **Pub/Sub** push |
| AI — extraction & drafts | **Vercel AI SDK** (`ai`, `@ai-sdk/openai`), model `gpt-4o-mini` |
| AI — classification | **TypeSafe SDK** (`@typesafe-ai/sdk`) through **OpenRouter** |
| Validation | **Zod** |
| Local infra | **Docker Compose** (Inngest dev server, MinIO, Redis) |

---

## Architecture

Code is organised into **modules** (`auth`, `integrations`, `mail`). Every module has the same layers, and a request always moves in one direction:

```text
Route  ->  Controller  ->  Service  ->  Repository  ->  Database
```

| Layer | Job |
|-------|-----|
| `*.route.ts` | URL → handler wiring, auth guard, request validation |
| `*.controller.ts` | Read the HTTP request, set cookies, send JSON |
| `*.service.ts` | Business rules (no `req`/`res`, no Prisma) |
| `*.repository.ts` | Database reads and writes via Prisma |
| `*.schema.ts` | Zod request schemas |
| `*.interface.ts` / `*.types.ts` | Shapes and contracts |

See [`src/modules/auth/HOW_AUTH_WORKS.md`](src/modules/auth/HOW_AUTH_WORKS.md) for a full walkthrough.

---

## Email processing pipeline

```text
Gmail ──► Google Pub/Sub ──► POST /api/v1/webhook/gmail-inbound ──► Inngest event
                                                                        │
 ┌──────────────────────────── Inngest workflow ────────────────────────┘
 │ 1. sync     – list new message ids since the last historyId
 │ 2. fetch    – fetch full messages in chunks, save to Postgres, attachments → MinIO
 │ 3. classify – category + intents  (TypeSafe SDK via OpenRouter)
 │ 4. extract  – notes / reminders / meetings  (Vercel AI SDK + OpenAI)
 │ 5. draft    – AI reply draft, if a reply is needed
 │ 6. wait     – pause until the user decides: approve / edit / reject
 │ 7. repeat   – "edit" creates a new draft round and loops back to step 6
 └──────────────────────────────────────────────────────────────────────
```

Inngest functions (`src/inngest/Functions/`):

| Function | Role |
|----------|------|
| `syncGmailNotification` | Turns a Pub/Sub notification into a list of new message ids |
| `processGmailEmails` | Fetch → classify → extract → draft → wait for decision |
| `reconcileGmailInbox` | Backfills a date range (for missed notifications or first sync) |

Each step is retryable on its own, so one failed chunk or AI call doesn't restart the whole run.

---

## Project structure

```text
backend/
├── prisma/
│   ├── schema.prisma            # Data model
│   └── migrations/
├── src/
│   ├── index.ts                 # Entry point: DB connect + HTTP server
│   ├── app.ts                   # Express app, middleware, routers, Inngest handler
│   ├── modules/
│   │   ├── auth/                # Signup, login, refresh, Google sign-in
│   │   ├── integrations/        # Connect / list / disconnect Gmail
│   │   └── mail/                # Emails, drafts, reminders, notes, attention
│   ├── inngest/                 # Inngest client + Gmail sync / process / reconcile
│   ├── aiSuperimo/              # AI: classification, extraction, draft agent
│   ├── webhook/                 # Gmail Pub/Sub push endpoint
│   ├── config/                  # Database + MinIO clients
│   ├── middleware/              # authorize() guard
│   ├── validators/              # Zod validation middleware
│   └── utils/                   # Errors, responses, JWT, Redis, token encryption
├── docker-compose.yml           # Inngest, MinIO, Redis
├── Dockerfile.inngest
└── .env.example
```

---

## Getting started

### Prerequisites

- **Node.js** 20+ and npm
- **Docker** + Docker Compose
- A **PostgreSQL** database (local or hosted)
- A **Google Cloud** project with:
  - an OAuth 2.0 client (Google sign-in and Gmail connect),
  - the Gmail API enabled,
  - a Pub/Sub topic for Gmail push notifications (optional locally — see `SKIP_PUBSUB_AUTH`)
- An **OpenAI** API key and an **OpenRouter** API key

### 1. Install

```bash
cd backend
npm install
```

### 2. Configure environment

```bash
cp .env.example .env
```

Fill in the values (see [Environment variables](#environment-variables)) and add `REDIS_PASSWORD`. Docker Compose uses it to start Redis, and the API uses it to connect.

### 3. Start local infrastructure

```bash
docker compose up -d
```

| Service | URL |
|---------|-----|
| Inngest dev server | http://localhost:8288 |
| MinIO API / console | http://localhost:9000 / http://localhost:9001 (`minioadmin` / `minioadmin`) |
| Redis | `localhost:6379` |

Create the bucket named in `MINIO_BUCKET` (default `attachments`) from the MinIO console.

### 4. Set up the database

```bash
npm run prisma:generate
npm run prisma:migrate
```

### 5. Run

```bash
npm run dev     # http://localhost:3000
```

Without Pub/Sub you can still pull mail in locally with `POST /api/v1/mail/gmail/reconcile` or `POST /api/v1/mail/dev/seed-emails`.

---

## Environment variables

| Variable | Purpose |
|----------|---------|
| `PORT` | API port (default `3000`) |
| `FRONTEND_ORIGIN` | Allowed CORS origin (default `http://localhost:5173`) |
| `DATABASE_URL` | PostgreSQL connection string |
| `JWT_SECRET` | Signs access / refresh tokens |
| `SESSION_SECRET` | Signs the short-lived OAuth session cookie |
| `STATE_SECRET` | Signs the OAuth `state` parameter for Gmail connect |
| `TOKEN_ENCRYPTION_KEY` | Encrypts stored Google OAuth tokens — 32 random bytes, base64 (`openssl rand -base64 32`) |
| `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` | Google OAuth client |
| `GOOGLE_REDIRECT_URI` | Callback for "Sign in with Google" |
| `GOOGLE_INTEGRATION_REDIRECT_URI` | Callback for "Connect Gmail" |
| `PUBSUB_TOPIC` | Pub/Sub topic Gmail publishes to |
| `PUBSUB_AUDIENCE` / `PUBSUB_SERVICE_ACCOUNT` | Verification of Pub/Sub push requests |
| `SKIP_PUBSUB_AUTH` | `true` to skip push verification in local dev |
| `INNGEST_DEV` | `1` to use the local Inngest dev server |
| `OPENAI_API_KEY` | Extraction and draft generation |
| `OPENROUTER_API_KEY` | Email classification |
| `MINIO_ENDPOINT`, `MINIO_ACCESS_KEY`, `MINIO_SECRET_KEY`, `MINIO_BUCKET`, `MINIO_REGION` | Attachment storage |
| `REDIS_PASSWORD` | Redis password (Docker Compose and the API) |

---

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start the API with hot reload (`tsx watch`) |
| `npm start` | Start the API |
| `npm run build` | Type-check and compile with `tsc` |
| `npm run inngest:dev` | Start only the Inngest dev server via Docker Compose |
| `npm run prisma:generate` | Generate the Prisma client |
| `npm run prisma:migrate` | Create / apply migrations in development |
| `npm run prisma:studio` | Open Prisma Studio |

---

## API reference

Base path: `/api/v1`. Routes marked 🔒 need an authenticated user.

### Auth — `/auth`

| Method | Path | Description |
|--------|------|-------------|
| `POST` | `/signup` | Register with email and password |
| `POST` | `/login` | Log in |
| `POST` | `/logout` | Log out |
| `POST` | `/refresh` | Refresh the access token |
| `GET` | `/me` 🔒 | Current user |
| `GET` | `/google/auth` | Start Google sign-in |
| `GET` | `/google/callback` | Google sign-in callback |

### Integrations — `/integrations`

| Method | Path | Description |
|--------|------|-------------|
| `GET` | `/` 🔒 | List connected integrations |
| `GET` | `/gmail/connect` 🔒 | Start the Gmail connect flow |
| `GET` | `/gmail/callback` 🔒 | Gmail connect callback |
| `DELETE` | `/:id` 🔒 | Disconnect an integration |

### Mail — `/mail`

| Method | Path | Description |
|--------|------|-------------|
| `GET` | `/emails` 🔒 | List emails (with filters) |
| `GET` | `/emails/:emailId` 🔒 | Email with its AI draft rounds |
| `PATCH` | `/emails/:emailId` 🔒 | Update an email (e.g. read status) |
| `POST` | `/emails/:emailId/drafts/:draftId/decision` 🔒 | Approve / reject / suggest an edit on a draft |
| `GET` | `/attention` 🔒 | Dashboard: items that need attention |
| `PATCH` | `/reminders/:reminderId` 🔒 | Update a reminder |
| `DELETE` | `/reminders/:reminderId` 🔒 | Delete a reminder |
| `DELETE` | `/notes/:noteId` 🔒 | Delete a note |
| `POST` | `/gmail/reconcile` 🔒 | Backfill Gmail for a date range |
| `POST` | `/dev/seed-emails` 🔒 | Seed sample emails (development) |

### Webhooks & jobs

| Method | Path | Description |
|--------|------|-------------|
| `POST` | `/api/v1/webhook/gmail-inbound` | Gmail Pub/Sub push endpoint |
| `*` | `/api/inngest` | Inngest function handler |

---

## Data model

Defined in [`prisma/schema.prisma`](prisma/schema.prisma):

| Model | Purpose |
|-------|---------|
| `User` | An account |
| `AuthIdentity` | How a user signs in (password, Google) |
| `Session` | Refresh-token sessions |
| `Integration` | A connected source (Gmail) with encrypted tokens and sync state |
| `Email` | A synced message with category and processing status |
| `Attachment` | File stored in MinIO, with scan status |
| `AIWrittenEmail` | An AI draft round and the user's decision |
| `Note` / `Reminder` / `Meeting` | Items extracted from email |
| `AgentRun` | A record of each AI run (type, status) |

---

## Further documentation

- [`src/modules/auth/HOW_AUTH_WORKS.md`](src/modules/auth/HOW_AUTH_WORKS.md) — module layering and the auth flow
- [`src/inngest/Functions/GMAIL_HELPERS.md`](src/inngest/Functions/GMAIL_HELPERS.md) — Gmail sync helpers and the Inngest pipeline
