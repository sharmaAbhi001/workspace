# Workspace — Frontend

The web app for [Workspace](../README.md). It includes the marketing landing page, sign-in, the inbox where you review AI drafts, the attention dashboard for reminders and notes, and settings for connecting Gmail.

---

## Table of contents

- [Tech stack](#tech-stack)
- [Architecture](#architecture)
- [Routes](#routes)
- [Project structure](#project-structure)
- [Getting started](#getting-started)
- [Environment variables](#environment-variables)
- [Scripts](#scripts)
- [Further documentation](#further-documentation)

---

## Tech stack

| Concern | Technology |
|---------|------------|
| Framework | **React 19** + **TypeScript** |
| Build tool | **Vite 8** (`@vitejs/plugin-react`) |
| Routing | **React Router 7** (lazy routes, `RequireAuth` / `GuestOnly` guards) |
| Server state | **TanStack Query 5** (+ Devtools in development) |
| Client / UI state | **Zustand 5** |
| HTTP | **Axios** — one shared instance with interceptors for auth headers, 401 refresh and error normalisation |
| Forms & validation | **React Hook Form** + **Zod** |
| Styling | **Tailwind CSS 4**, `tw-animate-css`, `class-variance-authority`, `tailwind-merge` |
| UI primitives | **shadcn** on **Base UI**, **lucide-react** icons |
| Motion | **Framer Motion**, **Lenis** smooth scrolling |
| Fonts | Geist, Geist Mono, Inter (Fontsource) |
| Linting | **Oxlint** |
| Offline | Service worker (`public/sw.js`) + offline page |

---

## Architecture

The app uses a **feature-based architecture**. Each feature owns its API calls, hooks, store, components, pages and types. Data flows in one direction:

```text
UI (components / pages)
        ↓ hooks only
Hooks (TanStack Query + Zustand selectors + React Hook Form)
        ↓ call
API services (pure async functions using the shared Axios client)
        ↓ HTTP
Backend REST API
```

Rules that keep state predictable:

| State | Owner |
|-------|-------|
| Server data (emails, drafts, reminders, integrations) | TanStack Query |
| Auth session mirror, UI flags | Zustand |
| Shareable filters / pagination | URL search params |
| Form input before submit | React Hook Form / local state |

Features never import each other's internals. Shared, business-free code lives in `shared/`. Full guide: [`FRONTEND_ARCHITECTURE.md`](FRONTEND_ARCHITECTURE.md).

---

## Routes

| Path | Page | Access |
|------|------|--------|
| `/` | Landing page | Public |
| `/privacy`, `/terms` | Legal pages | Public |
| `/auth` | Sign in / sign up (email or Google) | Guests only |
| `/app` | Attention dashboard — reminders and notes | Signed in |
| `/app/inbox` | Email list, thread, extracted details, AI draft panel | Signed in |
| `/app/settings` | Connect / disconnect Gmail | Signed in |

---

## Project structure

```text
frontend/
├── public/                      # Icons, service worker, offline page, OG image
├── src/
│   ├── main.tsx                 # Mount app, register service worker
│   ├── app/
│   │   ├── App.tsx
│   │   ├── providers/           # QueryClient + app providers
│   │   ├── router/              # Route tree, path constants, guards
│   │   └── layouts/             # Public, Auth and App (sidebar) layouts
│   ├── features/
│   │   ├── auth/                # Login, signup, Google sign-in, session store
│   │   ├── dashboard/           # Attention dashboard, reminders, notes
│   │   ├── inbox/               # Email list, thread, draft decisions
│   │   ├── settings/            # Gmail integration
│   │   ├── landing/             # Marketing site
│   │   └── legal/               # Privacy & terms
│   └── shared/
│       ├── api/                 # Axios client, interceptors, error types
│       ├── components/          # UI primitives, brand, system banners
│       ├── lib/                 # Utilities
│       └── sound/               # UI sound effects
├── FRONTEND_ARCHITECTURE.md
└── .env.example
```

Each feature folder follows the same layout: `api/`, `hooks/`, `components/`, `pages/`, optionally `store/` and `schemas/`, plus `types.ts` and `index.ts` as its public exports.

---

## Getting started

### Prerequisites

- **Node.js** 20+ and npm
- The [backend](../backend/README.md) running (default `http://localhost:3000`)

### Install and run

```bash
cd frontend
npm install
cp .env.example .env
npm run dev     # http://localhost:5173
```

Open http://localhost:5173, sign up, then go to **Settings → Connect Gmail**.

---

## Environment variables

| Variable | Purpose |
|----------|---------|
| `VITE_API_BASE_URL` | Backend base URL (default `http://localhost:3000`) |

Only `VITE_*` variables are exposed to the browser. Never put secrets here.

---

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start the Vite dev server |
| `npm run build` | Type-check and build for production |
| `npm run preview` | Preview the production build |
| `npm run lint` | Lint with Oxlint |

---

## Further documentation

- [`FRONTEND_ARCHITECTURE.md`](FRONTEND_ARCHITECTURE.md) — architecture, state rules, routing and conventions
