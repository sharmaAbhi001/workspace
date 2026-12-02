export function formatWhen(iso: string, withTime = false) {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return ""
  return date.toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    ...(withTime
      ? { hour: "numeric", minute: "2-digit" }
      : {}),
  })
}

export function reminderUrgency(iso: string, isDone: boolean) {
  if (isDone) return "done" as const
  const due = new Date(iso).getTime()
  if (Number.isNaN(due)) return "open" as const
  const now = Date.now()
  const day = 24 * 60 * 60 * 1000
  if (due < now) return "overdue" as const
  if (due - now < day) return "today" as const
  return "open" as const
}
