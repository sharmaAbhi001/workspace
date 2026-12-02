import { Trash2 } from "lucide-react"
import { Link } from "react-router-dom"

import { paths } from "@/app/router/paths"
import { getApiErrorMessage } from "@/shared/api/error"
import { Badge } from "@/shared/components/ui/badge"
import { cn } from "@/shared/lib/utils"

import { useDeleteReminder, useReminderDone } from "../hooks/use-attention"
import { formatWhen, reminderUrgency } from "../lib/dates"
import type { DashboardReminder } from "../types"

const urgencyChip: Record<
  ReturnType<typeof reminderUrgency>,
  { label: string; className: string } | null
> = {
  overdue: {
    label: "Overdue",
    className:
      "border-rose-500/40 bg-rose-500/15 text-rose-800 dark:text-rose-200",
  },
  today: {
    label: "Due soon",
    className:
      "border-amber-500/40 bg-amber-500/15 text-amber-900 dark:text-amber-200",
  },
  open: null,
  done: {
    label: "Done",
    className:
      "border-emerald-500/35 bg-emerald-500/12 text-emerald-800 dark:text-emerald-200",
  },
}

type ReminderBoardProps = {
  reminders: DashboardReminder[]
}

export function ReminderBoard({ reminders }: ReminderBoardProps) {
  const toggle = useReminderDone()
  const remove = useDeleteReminder()
  const error = toggle.error ?? remove.error
  const openCount = reminders.filter((item) => !item.isDone).length

  return (
    <section className="flex h-full min-h-[18rem] flex-col overflow-hidden rounded-xl border bg-card">
      <div className="flex items-center justify-between gap-3 border-b px-5 py-3.5">
        <div>
          <h2 className="text-sm font-medium">Reminders</h2>
          <p className="mt-0.5 text-xs text-muted-foreground">
            Tick one item to complete it. Only that reminder changes.
          </p>
        </div>
        <p className="shrink-0 text-sm tabular-nums text-muted-foreground">
          <span className="font-semibold text-foreground">{openCount}</span> open
        </p>
      </div>
      {error ? (
        <p className="px-5 pt-3 text-sm text-destructive">
          {getApiErrorMessage(error)}
        </p>
      ) : null}
      {reminders.length === 0 ? (
        <p className="px-5 py-12 text-sm text-muted-foreground">
          No reminders yet. Process inbox mail to extract follow-ups.
        </p>
      ) : (
        <ul className="min-h-0 flex-1 divide-y divide-border overflow-y-auto">
          {reminders.map((reminder) => {
            const urgency = reminderUrgency(reminder.date, reminder.isDone)
            const chip = urgencyChip[urgency]
            const toggling =
              toggle.isPending && toggle.variables?.reminderId === reminder.id
            const removing =
              remove.isPending && remove.variables === reminder.id
            const checkboxId = `reminder-${reminder.id}`

            return (
              <li
                key={reminder.id}
                className={cn(
                  "flex items-start gap-4 px-5 py-4 transition-colors hover:bg-muted/40",
                  urgency === "overdue" && "bg-rose-500/5 hover:bg-rose-500/10",
                  urgency === "today" && "bg-amber-500/5 hover:bg-amber-500/10",
                  reminder.isDone && "opacity-70"
                )}
              >
                <div className="pt-0.5">
                  <input
                    id={checkboxId}
                    type="checkbox"
                    className="size-4 cursor-pointer rounded border-input accent-primary disabled:cursor-wait"
                    checked={reminder.isDone}
                    disabled={toggling}
                    aria-label={
                      reminder.isDone
                        ? `Reopen ${reminder.title}`
                        : `Complete ${reminder.title}`
                    }
                    onChange={(event) => {
                      event.stopPropagation()
                      toggle.mutate({
                        reminderId: reminder.id,
                        isDone: event.target.checked,
                      })
                    }}
                    onClick={(event) => event.stopPropagation()}
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <label
                    htmlFor={checkboxId}
                    className="flex cursor-pointer flex-wrap items-center gap-2"
                  >
                    <span
                      className={cn(
                        "text-[15px] leading-snug",
                        reminder.isDone
                          ? "font-normal text-muted-foreground line-through"
                          : "font-semibold text-foreground"
                      )}
                    >
                      {reminder.title}
                    </span>
                    {chip ? (
                      <Badge
                        variant="outline"
                        className={cn("border font-medium", chip.className)}
                      >
                        {chip.label}
                      </Badge>
                    ) : null}
                  </label>
                  <p
                    className={cn(
                      "mt-1 text-sm tabular-nums",
                      urgency === "overdue"
                        ? "font-medium text-rose-600 dark:text-rose-300"
                        : "text-muted-foreground"
                    )}
                  >
                    {formatWhen(reminder.date, true)}
                  </p>
                  {reminder.description ? (
                    <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-muted-foreground">
                      {reminder.description}
                    </p>
                  ) : null}
                  {reminder.emailId ? (
                    <Link
                      to={`${paths.inbox}/${reminder.emailId}`}
                      className="mt-2 inline-block text-sm font-medium text-primary hover:underline"
                    >
                      {reminder.emailSubject ?? "Open email"}
                    </Link>
                  ) : null}
                </div>
                <button
                  type="button"
                  className="inline-flex h-7 shrink-0 items-center gap-1 rounded-lg px-2.5 text-[0.8rem] text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:opacity-50"
                  disabled={removing}
                  aria-label={`Remove ${reminder.title}`}
                  onClick={(event) => {
                    event.preventDefault()
                    event.stopPropagation()
                    remove.mutate(reminder.id)
                  }}
                >
                  <Trash2 className="size-3.5" />
                  <span className="hidden sm:inline">Remove</span>
                </button>
              </li>
            )
          })}
        </ul>
      )}
    </section>
  )
}
