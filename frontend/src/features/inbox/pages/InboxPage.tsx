import { Loader2, RefreshCw } from "lucide-react"
import { useEffect, useMemo, useRef, useState } from "react"
import { useNavigate, useParams, useSearchParams } from "react-router-dom"

import { paths } from "@/app/router/paths"
import { Button } from "@/shared/components/ui/button"
import { getApiErrorMessage } from "@/shared/api/error"
import { cn } from "@/shared/lib/utils"
import { useIntegrations } from "@/features/settings/hooks/use-integrations"

import { EmailListPane } from "../components/EmailListPane"
import { EmailThread } from "../components/EmailThread"
import { InboxFilters } from "../components/InboxFilters"
import { useEmailDetail } from "../hooks/use-email-detail"
import { useEmailList } from "../hooks/use-email-list"
import { usePatchEmail } from "../hooks/use-patch-email"
import { useSyncGmail } from "../hooks/use-sync-gmail"
import type { EmailCategory, EmailFolder, EmailListParams } from "../types"
import { EMAIL_CATEGORIES, PROCESSING_STATUSES } from "../types"

function parseFolder(value: string | null): EmailFolder {
  if (
    value &&
    (PROCESSING_STATUSES as readonly string[]).includes(value)
  ) {
    return value as EmailFolder
  }
  return "all"
}

function parseCategory(value: string | null): EmailCategory | undefined {
  if (value && EMAIL_CATEGORIES.includes(value as EmailCategory)) {
    return value as EmailCategory
  }
  return undefined
}

export function InboxPage() {
  const { emailId } = useParams()
  const [searchParams, setSearchParams] = useSearchParams()
  const navigate = useNavigate()
  const folder = parseFolder(searchParams.get("folder"))
  const category = parseCategory(searchParams.get("category"))
  const q = searchParams.get("q") ?? ""
  const [searchInput, setSearchInput] = useState(q)
  const [watchGeneration, setWatchGeneration] = useState(0)
  const [syncNotice, setSyncNotice] = useState<string | null>(null)
  const watching = watchGeneration > 0

  const listParams = useMemo<EmailListParams>(
    () => ({
      page: 1,
      pageSize: 40,
      q: q || undefined,
      category,
      processingStatus: folder === "all" ? undefined : folder,
    }),
    [category, folder, q]
  )

  const list = useEmailList(listParams, { poll: watching })
  const detail = useEmailDetail(emailId)
  const patch = usePatchEmail()
  const integrations = useIntegrations()
  const sync = useSyncGmail()
  const markedReadId = useRef<string | null>(null)
  const gmailAccounts =
    integrations.data?.filter(
      (item) => item.provider === "GMAIL" && item.status === "ACTIVE"
    ) ?? []

  useEffect(() => {
    const handle = window.setTimeout(() => {
      setSearchParams(
        (current) => {
          const next = new URLSearchParams(current)
          if (searchInput.trim()) next.set("q", searchInput.trim())
          else next.delete("q")
          return next
        },
        { replace: true }
      )
    }, 300)
    return () => window.clearTimeout(handle)
  }, [searchInput, setSearchParams])

  useEffect(() => {
    if (watchGeneration === 0) return
    const timer = window.setTimeout(() => setWatchGeneration(0), 180_000)
    return () => window.clearTimeout(timer)
  }, [watchGeneration])

  useEffect(() => {
    if (!emailId || !detail.data || detail.data.isRead) return
    if (markedReadId.current === emailId) return
    markedReadId.current = emailId
    patch.mutate({ emailId, isRead: true })
  }, [detail.data, emailId, patch])

  const queryString = searchParams.toString()
  const searchSuffix = queryString ? `?${queryString}` : ""

  function updateFolder(next: EmailFolder) {
    setSearchParams((current) => {
      const params = new URLSearchParams(current)
      if (next === "all") params.delete("folder")
      else params.set("folder", next)
      return params
    })
  }

  function updateCategory(next: EmailCategory | undefined) {
    setSearchParams((current) => {
      const params = new URLSearchParams(current)
      if (!next) params.delete("category")
      else params.set("category", next)
      return params
    })
  }

  function syncInbox() {
    if (!integrations.isPending && gmailAccounts.length === 0) {
      void navigate(paths.settings)
      return
    }

    setSyncNotice(null)
    sync.mutate(
      gmailAccounts.map((account) => account.id),
      {
        onSuccess: (result) => {
          setWatchGeneration((current) => current + 1)
          if (folder !== "all") updateFolder("all")
          const accountLabel =
            result.count === 1
              ? (gmailAccounts[0]?.providerEmail ?? "your Gmail account")
              : `${result.count} Gmail accounts`
          setSyncNotice(
            `Sync started for ${accountLabel}. Mail from ${result.from} through ${result.to} will appear here as it is fetched.`
          )
        },
      }
    )
  }

  return (
    <div className="-mx-4 -my-6 flex h-[calc(100svh-3.5rem)] min-h-0 flex-col border-t md:flex-row md:border-t-0">
      <aside className="hidden w-56 shrink-0 border-r md:block">
        <InboxFilters
          folder={folder}
          category={category}
          counts={list.data?.counts}
          search={searchInput}
          onFolderChange={updateFolder}
          onCategoryChange={updateCategory}
          onSearchChange={setSearchInput}
        />
      </aside>

      <section className="flex min-h-0 w-full flex-col border-b md:w-80 md:shrink-0 md:border-b-0 md:border-r">
        <div className="max-h-56 overflow-y-auto border-b md:hidden">
          <InboxFilters
            folder={folder}
            category={category}
            counts={list.data?.counts}
            search={searchInput}
            onFolderChange={updateFolder}
            onCategoryChange={updateCategory}
            onSearchChange={setSearchInput}
          />
        </div>
        <div className="flex items-center justify-between gap-2 border-b px-3 py-2">
          <p className="text-sm font-medium">Inbox</p>
          <Button
            type="button"
            size="xs"
            variant="outline"
            disabled={integrations.isPending || sync.isPending}
            onClick={syncInbox}
          >
            {sync.isPending ? (
              <Loader2 className="animate-spin" />
            ) : (
              <RefreshCw />
            )}
            {!integrations.isPending && gmailAccounts.length === 0
              ? "Connect Gmail"
              : sync.isPending
                ? "Syncing"
                : "Sync"}
          </Button>
        </div>
        {sync.isError ? (
          <p className="px-3 py-2 text-xs text-destructive">
            {getApiErrorMessage(sync.error)}
          </p>
        ) : null}
        {syncNotice ? (
          <p className="border-b bg-muted/40 px-3 py-2 text-xs text-muted-foreground">
            {syncNotice}
          </p>
        ) : null}
        <div className="min-h-0 flex-1 overflow-hidden">
          <EmailListPane
            items={list.data?.items ?? []}
            selectedId={emailId}
            search={searchSuffix}
            isLoading={list.isLoading}
          />
        </div>
      </section>

      <section
        className={cn(
          "min-h-0 min-w-0 flex-1",
          !emailId && "hidden md:block"
        )}
      >
        {!emailId ? (
          <div className="flex h-full items-center justify-center p-6 text-sm text-muted-foreground">
            Select a message, or sync Gmail to pull the last 30 days of mail.
          </div>
        ) : detail.isLoading ? (
          <p className="p-6 text-sm text-muted-foreground">Loading message…</p>
        ) : detail.isError ? (
          <p className="p-6 text-sm text-destructive">
            {getApiErrorMessage(detail.error)}
          </p>
        ) : detail.data ? (
          <EmailThread email={detail.data} />
        ) : null}
      </section>
    </div>
  )
}
