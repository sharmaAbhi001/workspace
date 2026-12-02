import { Button } from "@/shared/components/ui/button"
import { getApiErrorMessage } from "@/shared/api/error"

import { usePatchEmail } from "../hooks/use-patch-email"
import { formatWhen } from "../lib/labels"
import type { EmailDetail } from "../types"
import { DraftPanel } from "./DraftPanel"
import { ExtractedPanel } from "./ExtractedPanel"
import { MailChip } from "./MailChip"

type EmailThreadProps = {
  email: EmailDetail
}

export function EmailThread({ email }: EmailThreadProps) {
  const patch = usePatchEmail()

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="border-b px-4 py-3">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="min-w-0 space-y-1">
            <h2 className="text-base font-semibold tracking-tight">
              {email.subject}
            </h2>
            <p className="text-sm text-muted-foreground">
              {email.fromName || email.fromEmail} · {formatWhen(email.receivedAt)}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            <MailChip kind="status" value={email.processingStatus} />
            {email.category ? (
              <MailChip kind="category" value={email.category} />
            ) : null}
            <Button
              type="button"
              size="xs"
              variant="ghost"
              disabled={patch.isPending}
              onClick={() =>
                patch.mutate({ emailId: email.id, isRead: !email.isRead })
              }
            >
              {email.isRead ? "Mark unread" : "Mark read"}
            </Button>
          </div>
        </div>
        <p className="mt-2 break-all text-xs text-muted-foreground">
          id {email.id}
        </p>
        {patch.isError ? (
          <p className="mt-1 text-sm text-destructive">
            {getApiErrorMessage(patch.error)}
          </p>
        ) : null}
      </div>

      <div className="min-h-0 flex-1 space-y-6 overflow-y-auto p-4">
        <section className="whitespace-pre-wrap text-sm leading-relaxed">
          {email.body}
        </section>
        <ExtractedPanel email={email} />
        <DraftPanel email={email} />
      </div>
    </div>
  )
}
