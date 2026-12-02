import { Trash2 } from "lucide-react"
import { Link } from "react-router-dom"

import { paths } from "@/app/router/paths"
import { getApiErrorMessage } from "@/shared/api/error"

import { useDeleteNote } from "../hooks/use-attention"
import { formatWhen } from "../lib/dates"
import type { DashboardNote } from "../types"

type NotesBoardProps = {
  notes: DashboardNote[]
}

export function NotesBoard({ notes }: NotesBoardProps) {
  const remove = useDeleteNote()

  return (
    <section className="flex h-full min-h-[18rem] flex-col overflow-hidden rounded-xl border bg-card">
      <div className="flex items-center justify-between gap-3 border-b px-5 py-3.5">
        <div>
          <h2 className="text-sm font-medium">Notes</h2>
          <p className="mt-0.5 text-xs text-muted-foreground">
            Lasting details from mail. Remove when you are done with them.
          </p>
        </div>
        <p className="shrink-0 text-sm tabular-nums text-muted-foreground">
          <span className="font-semibold text-foreground">{notes.length}</span>{" "}
          saved
        </p>
      </div>
      {remove.isError ? (
        <p className="px-5 pt-3 text-sm text-destructive">
          {getApiErrorMessage(remove.error)}
        </p>
      ) : null}
      {notes.length === 0 ? (
        <p className="px-5 py-12 text-sm text-muted-foreground">
          No notes yet. They appear after extraction on processed emails.
        </p>
      ) : (
        <ul className="min-h-0 flex-1 divide-y divide-border overflow-y-auto">
          {notes.map((note) => {
            const removing = remove.isPending && remove.variables === note.id
            return (
              <li
                key={note.id}
                className="flex items-start gap-4 px-5 py-4 transition-colors hover:bg-muted/40"
              >
                <div className="min-w-0 flex-1">
                  <p className="text-[15px] font-semibold leading-snug">
                    {note.title}
                  </p>
                  <p className="mt-1 text-sm tabular-nums text-muted-foreground">
                    {formatWhen(note.createdAt)}
                  </p>
                  <p className="mt-1.5 line-clamp-4 text-sm leading-relaxed text-muted-foreground">
                    {note.content}
                  </p>
                  {note.emailId ? (
                    <Link
                      to={`${paths.inbox}/${note.emailId}`}
                      className="mt-2 inline-block text-sm font-medium text-primary hover:underline"
                    >
                      {note.emailSubject ?? "Open email"}
                    </Link>
                  ) : null}
                </div>
                <button
                  type="button"
                  className="inline-flex h-7 shrink-0 items-center gap-1 rounded-lg px-2.5 text-[0.8rem] text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:opacity-50"
                  disabled={removing}
                  aria-label={`Remove ${note.title}`}
                  onClick={(event) => {
                    event.stopPropagation()
                    remove.mutate(note.id)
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
