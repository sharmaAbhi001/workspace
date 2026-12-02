import { useEffect, useMemo, useRef, useState } from "react"
import { useNavigate, useParams, useSearchParams } from "react-router-dom"

import { paths } from "@/app/router/paths"
import { Button } from "@/shared/components/ui/button"
import { getApiErrorMessage } from "@/shared/api/error"
import { cn } from "@/shared/lib/utils"

import { EmailListPane } from "../components/EmailListPane"
import { EmailThread } from "../components/EmailThread"
import { InboxFilters } from "../components/InboxFilters"
import { useEmailDetail } from "../hooks/use-email-detail"
import { useEmailList } from "../hooks/use-email-list"
import { usePatchEmail } from "../hooks/use-patch-email"
import { useSeedEmails } from "../hooks/use-seed-emails"
import type { EmailCategory, EmailFolder, EmailListParams, SeededEmail } from "../types"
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
  const [seeded, setSeeded] = useState<SeededEmail[] | null>(null)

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

  const list = useEmailList(listParams)
  const detail = useEmailDetail(emailId)
  const patch = usePatchEmail()
  const seed = useSeedEmails()
  const markedReadId = useRef<string | null>(null)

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

  async function insertSamples() {
    const result = await seed.mutateAsync()
    setSeeded(result.emails)
    const first = result.emails[0]
    if (first) {
      void navigate(`${paths.inbox}/${first.emailId}${searchSuffix}`)
    }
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
          {import.meta.env.DEV ? (
            <Button
              type="button"
              size="xs"
              variant="outline"
              disabled={seed.isPending}
              onClick={() => void insertSamples()}
            >
              Insert sample emails
            </Button>
          ) : null}
        </div>
        {seed.isError ? (
          <p className="px-3 py-2 text-xs text-destructive">
            {getApiErrorMessage(seed.error)}
          </p>
        ) : null}
        {seeded ? (
          <div className="max-h-40 overflow-y-auto border-b bg-muted/40 px-3 py-2 text-xs">
            <p className="font-medium">
              Queued for processing — open{" "}
              <a
                className="underline"
                href="http://localhost:8288"
                target="_blank"
                rel="noreferrer"
              >
                Inngest
              </a>
            </p>
            {seeded.map((item) => (
              <pre key={item.emailId} className="mt-2 whitespace-pre-wrap break-all">
                {JSON.stringify(item.inngestEvent, null, 2)}
              </pre>
            ))}
          </div>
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
            Select a message, or insert samples and process them in Inngest.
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
