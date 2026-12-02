# Workspace

**An AI email assistant for solo entrepreneurs, small business owners, freelancers and creators — with human approval before every send.**

Workspace connects to your Gmail, reads new mail as it arrives, sorts it, pulls out the notes, reminders and meetings buried inside, and writes reply drafts for you. You review each draft: approve it, ask the AI to change it, or reject it. **Nothing is ever sent automatically.**

---

## Why this project exists

People who run a business on their own spend hours a day in their inbox. Most of that time goes to:

- sorting newsletters, receipts and notifications from mail that actually needs a reply,
- typing the same answers about pricing, policies and availability again and again,
- forgetting promises and follow-ups buried in long threads.

Fully automatic AI replies are risky: one wrong price or tone-deaf answer sent to a client costs more than the time it saved. Workspace takes the middle path. **AI does the reading, sorting and first draft; the person stays in control of what is sent.**

The core promise: *clear your inbox without losing control.*

### Who it is for

| User | Problem Workspace solves |
|------|--------------------------|
| Solo founder / small business owner | Too much mail, too little time to reply well |
| Freelancer with several inboxes | One review workflow across personal and business Gmail |
| Anyone quoting prices or policies | Drafts grounded in their own business information *(coming soon)* |
| Busy operators | Reminders and follow-ups pulled out of email so nothing is missed |

---

## What it does

### Available now

- **Sign in** with email and password, or with Google.
- **Connect Gmail**: one or more accounts, read-only scope, disconnect any time. Access tokens are encrypted.
- **Real-time sync**: new mail is processed as soon as it arrives.
- **Automatic sorting**: each email is categorised as important, personal, follow-up, meeting, transactional, notification, newsletter, promotional or spam.
- **Extraction**: notes, reminders and meetings are pulled out of the email.
- **AI reply drafts** for mail that needs a reply. You can **approve**, **edit with AI** (as many rounds as you like), or **reject**.
- **Attention dashboard**: reminders and notes that need you, in one place.
- **Inbox**: email list with filters, the thread, extracted details and the draft panel side by side.

### Coming soon

- **Knowledge base**: upload pricing, FAQs and policies so drafts use *your* information
- **Workspace Agent**: ask questions across your email, notes and documents
- **More sources**: Google Calendar, Google Meet, Outlook, WhatsApp, Instagram, YouTube, Microsoft Teams

Every new source follows the same rule: AI prepares, you approve.

---

## How it works

```text
  New email in Gmail
        │
        ▼
  1. Sync       — Workspace is notified and fetches the email
  2. Classify   — what kind of email is it? does it need a reply?
  3. Extract    — notes, reminders, meetings
  4. Draft      — AI writes a reply (only if one is needed)
  5. Review     — you approve, ask for changes, or reject
        │
        └──► changes requested → new draft → back to Review
```

**Non-negotiable rule:** the AI never sends an email without your approval.

---

## Use cases

| Use case | Flow | Outcome |
|----------|------|---------|
| Clear the inbox without losing control | Connect Gmail → AI sorts and drafts → you review | Faster replies, no accidental sends |
| Never miss a follow-up | Promises and dates become reminders on the dashboard | Commitments stay visible |
| Several inboxes, one workflow | Connect personal and business Gmail | One place to review everything |
| Accurate answers *(coming soon)* | Upload pricing/FAQ docs → drafts use them | Fewer wrong answers |
| Ask your workspace *(coming soon)* | "What did Rahul ask about pricing?" | Search and act in one place |

---

## Project overview

The repository has two apps:

| Part | What it is | Docs |
|------|------------|------|
| **Frontend** | React web app: landing page, sign-in, inbox, dashboard, settings | [`frontend/README.md`](frontend/README.md) |
| **Backend** | Node.js API and background workers: auth, Gmail sync, AI pipeline | [`backend/README.md`](backend/README.md) |

### Built with

- **Frontend:** React 19, TypeScript, Vite, React Router, TanStack Query, Zustand, Tailwind CSS, shadcn / Base UI, Framer Motion
- **Backend:** Node.js, TypeScript, Express 5, PostgreSQL + Prisma, Redis, Inngest, MinIO
- **AI:** OpenAI via the Vercel AI SDK (extraction and drafts), OpenRouter (classification)
- **Google:** Google OAuth, Gmail API, Google Cloud Pub/Sub

Setup steps, environment variables, the API and the project structure are in each app's README.

---

## Roadmap

**Next: make the Gmail loop a daily driver**
- Send approved drafts through Gmail
- Knowledge base uploads used in drafts, showing which sources each draft used
- Notifications when a draft is waiting for review

**Then**
- Workspace Agent: chat over email, notes and documents, with citations
- Tone presets ("formal", "short", "founder voice") and bulk triage

**Later**
- Calendar, Meet, Outlook, WhatsApp, Instagram, YouTube, Microsoft Teams
- Audit trail, team seats, pricing plans

The full product picture is in [`PRODUCT_FEATURES_AND_USECASES.md`](PRODUCT_FEATURES_AND_USECASES.md).
