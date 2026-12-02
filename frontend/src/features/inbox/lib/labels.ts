import type { EmailCategory, EmailFolder, ProcessingStatus } from "../types"

/** Distinct, muted chips — unique hue per category / status. */
export const CATEGORY_CHIP_CLASS: Record<EmailCategory, string> = {
  PROMOTIONAL:
    "border-fuchsia-500/35 bg-fuchsia-500/12 text-fuchsia-800 dark:text-fuchsia-200",
  TRANSACTIONAL:
    "border-teal-500/35 bg-teal-500/12 text-teal-800 dark:text-teal-200",
  NOTIFICATION:
    "border-sky-500/35 bg-sky-500/12 text-sky-800 dark:text-sky-200",
  NEWSLETTER:
    "border-violet-500/35 bg-violet-500/12 text-violet-800 dark:text-violet-200",
  PERSONAL:
    "border-amber-500/35 bg-amber-500/12 text-amber-900 dark:text-amber-200",
  IMPORTANT:
    "border-rose-500/40 bg-rose-500/15 text-rose-800 dark:text-rose-200",
  SPAM: "border-zinc-500/40 bg-zinc-500/15 text-zinc-700 dark:text-zinc-300",
  MEETING:
    "border-indigo-500/40 bg-indigo-500/15 text-indigo-800 dark:text-indigo-200",
  FOLLOW_UP:
    "border-orange-500/40 bg-orange-500/15 text-orange-900 dark:text-orange-200",
  SECURITY:
    "border-yellow-600/40 bg-yellow-500/15 text-yellow-950 dark:text-yellow-200",
  RECRUITING:
    "border-lime-600/40 bg-lime-500/15 text-lime-950 dark:text-lime-200",
}

export const STATUS_CHIP_CLASS: Record<ProcessingStatus, string> = {
  PENDING: "border-slate-500/35 bg-slate-500/12 text-slate-700 dark:text-slate-300",
  PROCESSING:
    "border-blue-500/40 bg-blue-500/15 text-blue-800 dark:text-blue-200",
  AWAITING_REVIEW:
    "border-amber-500/40 bg-amber-500/15 text-amber-900 dark:text-amber-200",
  DONE: "border-emerald-500/40 bg-emerald-500/15 text-emerald-800 dark:text-emerald-200",
  FAILED: "border-red-500/40 bg-red-500/15 text-red-800 dark:text-red-200",
}

export const FOLDER_DOT_CLASS: Record<EmailFolder, string> = {
  all: "bg-foreground/50",
  PENDING: "bg-slate-400",
  PROCESSING: "bg-blue-500",
  AWAITING_REVIEW: "bg-amber-500",
  DONE: "bg-emerald-500",
  FAILED: "bg-red-500",
}

export const DRAFT_CHIP_CLASS =
  "border-cyan-500/40 bg-cyan-500/15 text-cyan-800 dark:text-cyan-200"

export const DECISION_CHIP_CLASS: Record<string, string> = {
  PENDING:
    "border-cyan-500/40 bg-cyan-500/15 text-cyan-800 dark:text-cyan-200",
  APPROVED:
    "border-emerald-500/40 bg-emerald-500/15 text-emerald-800 dark:text-emerald-200",
  REJECTED: "border-red-500/40 bg-red-500/15 text-red-800 dark:text-red-200",
  EDIT_SUGGESTION:
    "border-amber-500/40 bg-amber-500/15 text-amber-900 dark:text-amber-200",
  SKIPPED: "border-zinc-500/35 bg-zinc-500/12 text-zinc-700 dark:text-zinc-300",
}

export const FOLDER_LABELS: Record<EmailFolder, string> = {
  all: "All",
  PENDING: "Pending",
  PROCESSING: "Processing",
  AWAITING_REVIEW: "Needs review",
  DONE: "Done",
  FAILED: "Failed",
}

export const CATEGORY_LABELS: Record<EmailCategory, string> = {
  PROMOTIONAL: "Promotional",
  TRANSACTIONAL: "Transactional",
  NOTIFICATION: "Notification",
  NEWSLETTER: "Newsletter",
  PERSONAL: "Personal",
  IMPORTANT: "Important",
  SPAM: "Spam",
  MEETING: "Meeting",
  FOLLOW_UP: "Follow-up",
  SECURITY: "Security",
  RECRUITING: "Recruiting",
}

export function formatStatus(status: ProcessingStatus) {
  return FOLDER_LABELS[status]
}

export function formatWhen(iso: string) {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return ""
  return date.toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  })
}
