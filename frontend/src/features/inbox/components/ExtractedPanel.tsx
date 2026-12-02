import { formatWhen } from "../lib/labels"
import type { EmailDetail } from "../types"

type ExtractedPanelProps = {
  email: EmailDetail
}

export function ExtractedPanel({ email }: ExtractedPanelProps) {
  const empty =
    email.notes.length === 0 &&
    email.reminders.length === 0 &&
    email.meetings.length === 0 &&
    email.attachments.length === 0

  if (empty) {
    return (
      <p className="text-sm text-muted-foreground">
        No notes, reminders, or meetings yet. They appear after Inngest
        finishes classification and extraction.
      </p>
    )
  }

  return (
    <div className="space-y-4">
      {email.notes.length > 0 ? (
        <section className="space-y-2">
          <h3 className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
            Notes
          </h3>
          <ul className="space-y-2">
            {email.notes.map((note) => (
              <li key={note.id} className="rounded-lg border p-2">
                <p className="text-sm font-medium">{note.title}</p>
                <p className="mt-1 whitespace-pre-wrap text-sm text-muted-foreground">
                  {note.content}
                </p>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {email.reminders.length > 0 ? (
        <section className="space-y-2">
          <h3 className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
            Reminders
          </h3>
          <ul className="space-y-2">
            {email.reminders.map((reminder) => (
              <li key={reminder.id} className="rounded-lg border p-2">
                <p className="text-sm font-medium">{reminder.title}</p>
                <p className="text-xs text-muted-foreground">
                  {formatWhen(reminder.date)}
                  {reminder.isDone ? " · done" : ""}
                </p>
                {reminder.description ? (
                  <p className="mt-1 text-sm text-muted-foreground">
                    {reminder.description}
                  </p>
                ) : null}
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {email.meetings.length > 0 ? (
        <section className="space-y-2">
          <h3 className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
            Meetings
          </h3>
          <ul className="space-y-2">
            {email.meetings.map((meeting) => (
              <li key={meeting.id} className="rounded-lg border p-2">
                <p className="text-sm font-medium">{meeting.title}</p>
                <p className="text-xs text-muted-foreground">
                  {formatWhen(meeting.startTime)} – {formatWhen(meeting.endTime)}{" "}
                  ({meeting.timezone})
                </p>
                <p className="text-sm text-muted-foreground">
                  {meeting.attendeeName || meeting.attendeeEmail}
                </p>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {email.attachments.length > 0 ? (
        <section className="space-y-2">
          <h3 className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
            Attachments
          </h3>
          <ul className="space-y-1 text-sm">
            {email.attachments.map((file) => (
              <li key={file.id}>
                {file.filename} · {Math.round(file.sizeBytes / 1024)} KB ·{" "}
                {file.scanStatus}
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  )
}
