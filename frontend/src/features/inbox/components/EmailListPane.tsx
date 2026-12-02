import { NavLink } from "react-router-dom"

import { paths } from "@/app/router/paths"
import { cn } from "@/shared/lib/utils"

import { formatWhen } from "../lib/labels"
import type { EmailListItem } from "../types"
import { MailChip } from "./MailChip"

type EmailListPaneProps = {
  items: EmailListItem[]
  selectedId: string | undefined
  search: string
  isLoading: boolean
}

export function EmailListPane({
  items,
  selectedId,
  search,
  isLoading,
}: EmailListPaneProps) {
  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="border-b px-3 py-2">
        <p className="text-sm font-medium">Latest mail</p>
        <p className="text-xs text-muted-foreground">Newest first</p>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto">
        {isLoading ? (
          <p className="px-3 py-6 text-sm text-muted-foreground">Loading…</p>
        ) : items.length === 0 ? (
          <p className="px-3 py-6 text-sm text-muted-foreground">
            No mail in this view.
          </p>
        ) : (
          <ul>
            {items.map((item) => (
              <li key={item.id}>
                <NavLink
                  to={`${paths.inbox}/${item.id}${search}`}
                  className={cn(
                    "block border-b px-3 py-3 hover:bg-muted/50",
                    selectedId === item.id && "bg-muted/70",
                    !item.isRead && "bg-primary/5"
                  )}
                >
                  <div className="flex items-start justify-between gap-2">
                    <p
                      className={cn(
                        "truncate text-sm",
                        !item.isRead && "font-semibold"
                      )}
                    >
                      {item.fromName || item.fromEmail || "Unknown sender"}
                    </p>
                    <time className="shrink-0 text-[11px] text-muted-foreground">
                      {formatWhen(item.receivedAt)}
                    </time>
                  </div>
                  <p
                    className={cn(
                      "mt-0.5 truncate text-sm",
                      !item.isRead && "font-medium"
                    )}
                  >
                    {item.subject}
                  </p>
                  <p className="mt-0.5 line-clamp-2 text-xs text-muted-foreground">
                    {item.snippet}
                  </p>
                  <div className="mt-2 flex flex-wrap gap-1">
                    <MailChip kind="status" value={item.processingStatus} />
                    {item.category ? (
                      <MailChip kind="category" value={item.category} />
                    ) : null}
                    {item.hasPendingDraft ? <MailChip kind="draft" /> : null}
                  </div>
                </NavLink>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}
