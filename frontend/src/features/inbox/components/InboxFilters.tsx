import { Badge } from "@/shared/components/ui/badge"
import { Button } from "@/shared/components/ui/button"
import { cn } from "@/shared/lib/utils"

import {
  CATEGORY_CHIP_CLASS,
  CATEGORY_LABELS,
  FOLDER_DOT_CLASS,
  FOLDER_LABELS,
} from "../lib/labels"
import type {
  EmailCategory,
  EmailFolder,
  EmailListCounts,
} from "../types"
import { EMAIL_CATEGORIES } from "../types"

const FOLDERS: EmailFolder[] = [
  "all",
  "PENDING",
  "PROCESSING",
  "AWAITING_REVIEW",
  "DONE",
  "FAILED",
]

type InboxFiltersProps = {
  folder: EmailFolder
  category: EmailCategory | undefined
  counts: EmailListCounts | undefined
  search: string
  onFolderChange: (folder: EmailFolder) => void
  onCategoryChange: (category: EmailCategory | undefined) => void
  onSearchChange: (value: string) => void
}

export function InboxFilters({
  folder,
  category,
  counts,
  search,
  onFolderChange,
  onCategoryChange,
  onSearchChange,
}: InboxFiltersProps) {
  return (
    <div className="flex h-full min-h-0 flex-col gap-4 overflow-y-auto p-3">
      <div>
        <p className="mb-2 px-1 text-xs font-medium uppercase tracking-wide text-muted-foreground">
          Folders
        </p>
        <ul className="space-y-0.5">
          {FOLDERS.map((item) => {
            const count =
              item === "all" ? counts?.all : counts?.[item]
            return (
              <li key={item}>
                <button
                  type="button"
                  onClick={() => onFolderChange(item)}
                  className={cn(
                    "flex w-full items-center justify-between rounded-lg px-2 py-1.5 text-left text-sm",
                    folder === item
                      ? "bg-muted font-medium"
                      : "hover:bg-muted/60"
                  )}
                >
                  <span className="flex items-center gap-2">
                    <span
                      className={cn(
                        "size-1.5 shrink-0 rounded-full",
                        FOLDER_DOT_CLASS[item]
                      )}
                    />
                    {FOLDER_LABELS[item]}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    {count ?? 0}
                  </span>
                </button>
              </li>
            )
          })}
        </ul>
      </div>

      <div>
        <p className="mb-2 px-1 text-xs font-medium uppercase tracking-wide text-muted-foreground">
          Labels
        </p>
        <div className="flex flex-wrap gap-1.5">
          {EMAIL_CATEGORIES.map((item) => {
            const selected = category === item
            const count = counts?.categories[item] ?? 0
            return (
              <Button
                key={item}
                type="button"
                size="xs"
                variant="outline"
                className={cn(
                  "border",
                  CATEGORY_CHIP_CLASS[item],
                  selected && "ring-2 ring-ring/60"
                )}
                onClick={() => onCategoryChange(selected ? undefined : item)}
              >
                {CATEGORY_LABELS[item]}
                {count > 0 ? (
                  <Badge
                    variant="ghost"
                    className="h-4 bg-transparent px-1 opacity-80"
                  >
                    {count}
                  </Badge>
                ) : null}
              </Button>
            )
          })}
        </div>
      </div>

      <label className="block space-y-1.5 px-1">
        <span className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
          Search
        </span>
        <input
          value={search}
          onChange={(event) => onSearchChange(event.target.value)}
          placeholder="Subject or sender"
          className="flex h-8 w-full rounded-lg border border-input bg-transparent px-2.5 text-sm outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 dark:bg-input/30"
        />
      </label>
    </div>
  )
}
