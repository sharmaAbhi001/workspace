import { useState } from "react"

import { Button } from "@/shared/components/ui/button"
import { getApiErrorMessage } from "@/shared/api/error"

import { useDraftDecision } from "../hooks/use-draft-decision"
import type { EmailDetail, MailDraft } from "../types"
import { MailChip } from "./MailChip"

type DraftPanelProps = {
  email: EmailDetail
}

function latestDraft(email: EmailDetail): MailDraft | null {
  if (email.latestPendingDraft) return email.latestPendingDraft
  if (email.drafts.length === 0) return null
  return email.drafts[email.drafts.length - 1] ?? null
}

export function DraftPanel({ email }: DraftPanelProps) {
  const [instructions, setInstructions] = useState("")
  const [showEdit, setShowEdit] = useState(false)
  const decision = useDraftDecision(email.id)
  const pending = email.latestPendingDraft
  const draft = latestDraft(email)
  const waiting =
    email.processingStatus === "PENDING" ||
    email.processingStatus === "PROCESSING" ||
    (email.processingStatus === "AWAITING_REVIEW" && !pending)

  async function submit(
    next: "APPROVED" | "REJECTED" | "EDIT_SUGGESTION"
  ) {
    if (!pending) return
    await decision.mutateAsync({
      draftId: pending.id,
      decision: next,
      instructions: next === "EDIT_SUGGESTION" ? instructions.trim() : undefined,
    })
    setInstructions("")
    setShowEdit(false)
  }

  if (waiting && !draft) {
    return (
      <div className="space-y-2 rounded-lg border p-3">
        <p className="text-sm font-medium">
          {email.processingStatus === "PROCESSING"
            ? "Processing…"
            : "Queued for Inngest"}
        </p>
        <p className="text-sm text-muted-foreground">
          Insert sample emails now sends{" "}
          <code className="text-xs">gmail/emails.process.requested</code>. Watch
          the run at localhost:8288. Email id:
        </p>
        <code className="block break-all rounded-md bg-muted px-2 py-1 text-xs">
          {email.id}
        </code>
      </div>
    )
  }

  if (waiting && draft && !pending) {
    return (
      <div className="space-y-2 rounded-lg border p-3">
        <p className="text-sm font-medium">Rewriting draft…</p>
        <p className="text-sm text-muted-foreground">
          Inngest is generating the next round. This panel refreshes automatically.
        </p>
      </div>
    )
  }

  if (!draft) {
    return (
      <p className="text-sm text-muted-foreground">
        No reply draft. This message may not need a reply.
      </p>
    )
  }

  return (
    <div className="space-y-3 rounded-lg border p-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm font-medium">AI draft reply</p>
        <MailChip
          kind="decision"
          value={pending ? "PENDING" : draft.decision}
        />
      </div>
      <p className="text-xs text-muted-foreground">
        Round {draft.round} · {draft.aiModel}
      </p>
      <p className="text-sm font-medium">{draft.subject}</p>
      <p className="whitespace-pre-wrap text-sm leading-relaxed">{draft.body}</p>

      {pending ? (
        <>
          <p className="text-xs text-muted-foreground">
            Approve (not sent to Gmail). Delivery waits until the Google app is
            verified.
          </p>
          {decision.isError ? (
            <p className="text-sm text-destructive">
              {getApiErrorMessage(decision.error)}
            </p>
          ) : null}
          {showEdit ? (
            <div className="space-y-2">
              <textarea
                value={instructions}
                onChange={(event) => setInstructions(event.target.value)}
                rows={4}
                placeholder="Tell the model how to rewrite this draft"
                className="w-full rounded-lg border border-input bg-transparent px-3 py-2 text-sm outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 dark:bg-input/30"
              />
              <div className="flex flex-wrap gap-2">
                <Button
                  type="button"
                  size="sm"
                  disabled={!instructions.trim() || decision.isPending}
                  onClick={() => void submit("EDIT_SUGGESTION")}
                >
                  Send instructions
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  onClick={() => setShowEdit(false)}
                >
                  Cancel
                </Button>
              </div>
            </div>
          ) : (
            <div className="flex flex-wrap gap-2">
              <Button
                type="button"
                size="sm"
                disabled={decision.isPending}
                onClick={() => void submit("APPROVED")}
              >
                Approve
              </Button>
              <Button
                type="button"
                size="sm"
                variant="outline"
                disabled={decision.isPending}
                onClick={() => setShowEdit(true)}
              >
                Edit with AI
              </Button>
              <Button
                type="button"
                size="sm"
                variant="ghost"
                disabled={decision.isPending}
                onClick={() => void submit("REJECTED")}
              >
                Reject
              </Button>
            </div>
          )}
        </>
      ) : null}
    </div>
  )
}
