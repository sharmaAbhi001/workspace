import { FileText, Inbox, Plug, Sparkles, type LucideIcon } from "lucide-react"
import { useState, type ReactNode } from "react"
import { Link } from "react-router-dom"

import { paths } from "@/app/router/paths"
import { useAuth } from "@/features/auth/hooks/use-auth"
import { useEmailList } from "@/features/inbox"
import { useIntegrations } from "@/features/settings/hooks/use-integrations"
import { getApiErrorMessage } from "@/shared/api/error"
import { GmailIcon } from "@/shared/components/icons/BrandIcons"
import { InboxField } from "@/shared/components/matrix/InboxField"
import { cn } from "@/shared/lib/utils"

import { NotesBoard } from "../components/NotesBoard"
import { ReminderBoard } from "../components/ReminderBoard"
import { useAttentionBoard } from "../hooks/use-attention"
import { formatWhen } from "../lib/dates"

function greeting(now: Date) {
  const hour = now.getHours()
  if (hour < 12) return "Good morning"
  if (hour < 18) return "Good afternoon"
  return "Good evening"
}

function Panel({
  title,
  aside,
  children,
  className,
}: {
  title: ReactNode
  aside?: ReactNode
  children: ReactNode
  className?: string
}) {
  return (
    <section className={cn("flex flex-col rounded-xl border bg-card", className)}>
      <div className="flex items-center justify-between gap-3 border-b px-5 py-3.5">
        <h2 className="text-sm font-medium">{title}</h2>
        {aside ? <div className="text-xs text-muted-foreground">{aside}</div> : null}
      </div>
      {children}
    </section>
  )
}

function Empty({
  icon: Icon,
  title,
  text,
  action,
}: {
  icon: LucideIcon
  title: string
  text: string
  action?: ReactNode
}) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-2 px-6 py-12 text-center">
      <span className="mb-1 flex size-10 items-center justify-center rounded-full bg-accent text-accent-foreground">
        <Icon className="size-[18px]" />
      </span>
      <p className="text-sm font-medium">{title}</p>
      <p className="max-w-xs text-sm text-muted-foreground">{text}</p>
      {action}
    </div>
  )
}

export function DashboardPage() {
  const { user } = useAuth()
  const integrations = useIntegrations()
  const review = useEmailList({
    page: 1,
    pageSize: 5,
    processingStatus: "AWAITING_REVIEW",
  })
  const attention = useAttentionBoard()
  const [now] = useState(() => new Date())

  const firstName = user?.name?.split(" ")[0] ?? "there"
  const accounts = integrations.data?.filter((item) => item.status === "ACTIVE") ?? []
  const loading = integrations.isPending
  const connected = accounts.length > 0
  const today = now.toLocaleDateString(undefined, {
    weekday: "long",
    month: "long",
    day: "numeric",
  })
  const pendingDrafts = review.data?.counts.AWAITING_REVIEW ?? 0
  const openReminders = attention.data?.openReminderCount ?? 0
  const reviewItems = review.data?.items ?? []

  const stats: { label: string; value: string; to?: string }[] = [
    {
      label: "Drafts to review",
      value: review.isPending ? "…" : String(pendingDrafts),
      to: `${paths.inbox}?folder=AWAITING_REVIEW`,
    },
    {
      label: "Open reminders",
      value: attention.isPending ? "…" : String(openReminders),
    },
    {
      label: "Connected accounts",
      value: loading ? "…" : String(accounts.length),
      to: paths.settings,
    },
  ]

  return (
    <div className="mx-auto max-w-6xl">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm text-muted-foreground">{today}</p>
          <h1 className="font-display mt-1 text-[clamp(2.25rem,4vw,3.25rem)]">
            {greeting(now)}, {firstName}
          </h1>
        </div>
        {connected ? (
          <div className="flex flex-wrap gap-2 text-xs text-muted-foreground">
            {accounts.map((account) => (
              <span
                key={account.id}
                className="inline-flex items-center gap-1.5 rounded-full border bg-card px-2.5 py-1"
              >
                <GmailIcon className="size-3.5" />
                {account.providerEmail}
              </span>
            ))}
          </div>
        ) : null}
      </header>

      <dl className="mt-8 grid grid-cols-3 divide-x rounded-xl border bg-card">
        {stats.map((stat) => {
          const body = (
            <>
              <dt className="text-xs text-muted-foreground">{stat.label}</dt>
              <dd className="mt-1 text-2xl font-medium tracking-tight tabular-nums sm:text-3xl">
                {stat.value}
              </dd>
            </>
          )
          return (
            <div key={stat.label} className="px-4 py-4 sm:px-6">
              {stat.to ? (
                <Link to={stat.to} className="block transition-opacity hover:opacity-80">
                  {body}
                </Link>
              ) : (
                body
              )}
            </div>
          )
        })}
      </dl>

      {!loading && !connected ? (
        <section className="relative mt-6 overflow-hidden rounded-xl bg-ink text-ink-foreground [--border:color-mix(in_oklab,var(--ink-foreground)_10%,transparent)] [--chart-3:color-mix(in_oklab,var(--primary)_70%,white)] [--foreground:var(--ink-foreground)]">
          <div className="absolute inset-y-0 right-0 hidden w-1/2 md:block">
            <InboxField className="absolute inset-0 [mask-image:linear-gradient(to_right,transparent,black_35%)]" />
          </div>
          <div className="relative max-w-md p-6 sm:p-8">
            <h2 className="text-xl font-medium tracking-tight">Connect Gmail to get your first drafts</h2>
            <p className="mt-2 text-sm text-ink-foreground/70">
              Workspace starts sorting new mail as soon as an inbox is linked.
              Access is read-only, and nothing is sent without you.
            </p>
            <Link
              to={paths.settings}
              className="mt-5 inline-flex h-10 items-center gap-2 rounded-md bg-ink-foreground px-4 text-sm font-medium text-ink transition-opacity hover:opacity-90"
            >
              <Plug className="size-4" />
              Connect Gmail
            </Link>
          </div>
        </section>
      ) : null}

      {attention.isError ? (
        <p className="mt-6 text-sm text-destructive">{getApiErrorMessage(attention.error)}</p>
      ) : null}

      <div className="mt-6 grid items-start gap-6 lg:grid-cols-[1fr_1.25fr]">
        <div className="flex flex-col gap-6">
          <Panel
            title={<span className="mark-highlight">Needs you</span>}
            aside={review.isPending ? "…" : `${pendingDrafts} waiting`}
            className="min-h-[18rem]"
          >
            {review.isError ? (
              <p className="px-5 py-8 text-sm text-destructive">
                {getApiErrorMessage(review.error)}
              </p>
            ) : review.isPending ? (
              <p className="px-5 py-12 text-sm text-muted-foreground">Loading mail…</p>
            ) : reviewItems.length === 0 ? (
              <Empty
                icon={Inbox}
                title={connected ? "You're all caught up" : "Nothing here yet"}
                text={
                  connected
                    ? "New emails that need a decision will appear here with a draft ready."
                    : "Once Gmail is connected, emails that need a decision land here."
                }
              />
            ) : (
              <ul className="divide-y">
                {reviewItems.map((email) => (
                  <li key={email.id}>
                    <Link
                      to={`${paths.inbox}/${email.id}`}
                      className="flex flex-col gap-0.5 px-5 py-3.5 transition-colors hover:bg-accent/40"
                    >
                      <span className="truncate text-sm font-medium">
                        {email.subject || "(no subject)"}
                      </span>
                      <span className="truncate text-xs text-muted-foreground">
                        {email.fromName || email.fromEmail || "Unknown sender"}
                        {email.receivedAt ? ` · ${formatWhen(email.receivedAt, true)}` : ""}
                      </span>
                    </Link>
                  </li>
                ))}
                {pendingDrafts > reviewItems.length ? (
                  <li className="px-5 py-3">
                    <Link
                      to={`${paths.inbox}?folder=AWAITING_REVIEW`}
                      className="text-sm font-medium text-primary hover:underline"
                    >
                      View all {pendingDrafts} in inbox
                    </Link>
                  </li>
                ) : null}
              </ul>
            )}
          </Panel>

          <ReminderBoard reminders={attention.data?.reminders ?? []} />
        </div>

        <div className="flex flex-col gap-6">
          <Panel title="Draft" className="min-h-[16rem]">
            <Empty
              icon={Sparkles}
              title={
                pendingDrafts > 0
                  ? `${pendingDrafts} draft${pendingDrafts === 1 ? "" : "s"} waiting`
                  : "Pick an email to see its draft"
              }
              text="Each draft shows the documents it used. Approve it, ask for a change, or reject it."
              action={
                pendingDrafts > 0 ? (
                  <Link
                    to={`${paths.inbox}?folder=AWAITING_REVIEW`}
                    className="mt-1 text-sm font-medium text-primary hover:underline"
                  >
                    Review in inbox
                  </Link>
                ) : undefined
              }
            />
          </Panel>
          <NotesBoard notes={attention.data?.notes ?? []} />
        </div>
      </div>

      <Panel title="Documents" aside="Coming soon" className="mt-6">
        <div className="flex flex-col gap-4 px-5 py-5 sm:flex-row sm:items-center">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-accent text-accent-foreground">
            <FileText className="size-[18px]" />
          </span>
          <p className="text-sm text-muted-foreground">
            Upload your pricing sheet, FAQs, and policies so drafts use your real
            details. Uploads open soon.
          </p>
        </div>
      </Panel>
    </div>
  )
}
