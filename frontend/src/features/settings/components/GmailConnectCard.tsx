import { Loader2 } from "lucide-react"
import { useEffect, useState } from "react"
import { useSearchParams } from "react-router-dom"

import { getApiErrorMessage } from "@/shared/api/error"
import { GmailIcon } from "@/shared/components/icons/BrandIcons"
import { Button } from "@/shared/components/ui/button"

import { useConnectGmail } from "../hooks/use-connect-gmail"
import { useIntegrations } from "../hooks/use-integrations"
import { GmailConsentDialog } from "./GmailConsentDialog"

export function GmailConnectCard() {
  const [open, setOpen] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [banner, setBanner] = useState<string | null>(null)
  const [searchParams, setSearchParams] = useSearchParams()

  const integrations = useIntegrations()
  const connectGmail = useConnectGmail()

  const gmailAccounts =
    integrations.data?.filter(
      (item) => item.provider === "GMAIL" && item.status === "ACTIVE"
    ) ?? []

  useEffect(() => {
    const status = searchParams.get("gmail")
    if (!status) return

    if (status === "connected") {
      setBanner("Gmail connected successfully.")
      void integrations.refetch()
    } else if (status === "error") {
      setBanner(
        searchParams.get("message") ?? "Could not connect Gmail. Try again."
      )
    }

    const next = new URLSearchParams(searchParams)
    next.delete("gmail")
    next.delete("message")
    setSearchParams(next, { replace: true })
  }, [searchParams, setSearchParams, integrations.refetch])

  function handleContinue() {
    if (connectGmail.isPending) return
    setError(null)
    connectGmail.mutate(undefined, {
      onError: (err) => {
        setError(getApiErrorMessage(err, "Could not start Gmail connect"))
      },
    })
  }

  return (
    <>
      <section className="overflow-hidden rounded-2xl border bg-card">
        <div className="flex flex-col gap-4 p-5 sm:flex-row sm:items-start sm:p-6">
          <span className="flex size-12 shrink-0 items-center justify-center rounded-xl border bg-background">
            <GmailIcon className="size-7" />
          </span>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-lg font-semibold">Gmail</h2>
              {gmailAccounts.length > 0 ? (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-success/10 px-2 py-0.5 text-xs font-medium text-success">
                  <span className="size-1.5 rounded-full bg-success" />
                  Connected
                </span>
              ) : null}
            </div>
            <p className="mt-1 text-sm text-muted-foreground">
              Workspace reads new mail to sort it and draft replies. It never
              sends anything without your approval.
            </p>
          </div>
          <Button
            type="button"
            className="h-9 gap-2 px-3.5 sm:self-center"
            variant={gmailAccounts.length > 0 ? "outline" : "default"}
            onClick={() => {
              setError(null)
              setOpen(true)
            }}
          >
            {gmailAccounts.length > 0 ? "Add another account" : "Connect Gmail"}
          </Button>
        </div>

        {banner ? (
          <p className="border-t bg-accent/50 px-5 py-3 text-sm text-accent-foreground sm:px-6" role="status">
            {banner}
          </p>
        ) : null}

        <div className="border-t bg-background/60">
          {integrations.isPending ? (
            <div className="flex items-center gap-2 px-5 py-4 text-sm text-muted-foreground sm:px-6">
              <Loader2 className="size-4 animate-spin" />
              Loading connected accounts…
            </div>
          ) : gmailAccounts.length > 0 ? (
            <ul className="divide-y">
              {gmailAccounts.map((account) => (
                <li
                  key={account.id}
                  className="flex items-center justify-between gap-3 px-5 py-3.5 sm:px-6"
                >
                  <p className="truncate text-sm font-medium">{account.providerEmail}</p>
                  <span className="shrink-0 text-xs text-muted-foreground">Syncing</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="px-5 py-4 text-sm text-muted-foreground sm:px-6">
              No account connected yet. Connect one to start getting drafts.
            </p>
          )}
        </div>
      </section>

      <GmailConsentDialog
        open={open}
        onOpenChange={setOpen}
        onContinue={handleContinue}
        isPending={connectGmail.isPending}
        error={error}
      />
    </>
  )
}
