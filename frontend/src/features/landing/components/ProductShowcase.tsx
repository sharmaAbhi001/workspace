import {
  AnimatePresence,
  motion,
  useInView,
  useReducedMotion,
  useScroll,
  useTransform,
} from "framer-motion"
import {
  Bell,
  Check,
  FileText,
  Inbox,
  LayoutDashboard,
  PenLine,
  Plug,
  RotateCcw,
  Search,
  Sparkles,
  X,
} from "lucide-react"
import { useEffect, useRef, useState, type ReactNode } from "react"

import { LogoMark } from "@/shared/components/brand/Logo"
import { GmailIcon } from "@/shared/components/icons/BrandIcons"
import { cn } from "@/shared/lib/utils"

import { useApprovalQueue, type ApprovalQueue } from "./demo/useApprovalQueue"

const DESIGN_W = 1180
const DESIGN_H = 700

/** Renders children at a fixed design size and scales them to the container width. */
function ScaledFrame({ children, onScale }: { children: ReactNode; onScale?: (s: number) => void }) {
  const ref = useRef<HTMLDivElement>(null)
  const [scale, setScale] = useState(1)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const ro = new ResizeObserver(([entry]) => {
      if (!entry) return
      const s = Math.min(1, entry.contentRect.width / DESIGN_W)
      setScale(s)
      onScale?.(s)
    })
    ro.observe(el)
    return () => ro.disconnect()
  }, [onScale])

  return (
    <div ref={ref} style={{ height: DESIGN_H * scale }} className="relative w-full">
      <div
        style={{ width: DESIGN_W, height: DESIGN_H, transform: `scale(${scale})` }}
        className="absolute top-0 left-1/2 origin-top -translate-x-1/2"
      >
        {children}
      </div>
    </div>
  )
}

function DraftPanel({ q, className }: { q: ApprovalQueue; className?: string }) {
  const { current } = q

  if (!current) {
    return (
      <div className={cn("flex flex-col items-center justify-center gap-3 p-6 text-center", className)}>
        <span className="flex size-10 items-center justify-center rounded-full bg-success/12 text-success">
          <Check className="size-5" />
        </span>
        <p className="text-lg font-medium tracking-tight">Inbox clear</p>
        <p className="max-w-[16rem] text-[13px] text-muted-foreground">
          {q.sent} {q.sent === 1 ? "reply" : "replies"} sent, each one approved by you.
        </p>
        <button
          type="button"
          onClick={q.reset}
          className="mt-1 inline-flex h-8 items-center gap-1.5 rounded-md border px-3 text-[12px] font-medium hover:bg-muted"
        >
          <RotateCcw className="size-3.5" /> Run it again
        </button>
      </div>
    )
  }

  return (
    <div className={cn("flex flex-col", className)}>
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={current.id}
          className="flex flex-1 flex-col"
          initial={{ opacity: 0, x: 12 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -16 }}
          transition={{ duration: 0.22 }}
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-[13px] font-medium">{current.from}</p>
              <p className="text-[12px] text-muted-foreground">{current.subject}</p>
            </div>
            <span className="text-[11px] text-muted-foreground">{current.time}</span>
          </div>
          <p className="mt-3 text-[13px] leading-relaxed text-muted-foreground">{current.body}</p>

          <div className="relative mt-4 rounded-lg border border-primary/25 bg-accent/40 p-4">
            <p className="flex items-center gap-1.5 text-[12px] font-medium text-accent-foreground">
              <Sparkles className="size-3.5" /> {q.isRevised ? `Draft, edited: ${current.instruction.toLowerCase()}` : "Draft reply"}
            </p>
            <p className="mt-2 min-h-[4.5rem] text-[13px] leading-relaxed">
              {q.shown}
              {!q.done ? <span className="ml-0.5 inline-block h-3.5 w-px translate-y-0.5 animate-pulse bg-primary" /> : null}
            </p>
            <div className="mt-3 flex flex-wrap items-center gap-1.5 text-[11px] text-muted-foreground">
              Used
              {current.sources.map((d) => (
                <span key={d} className="inline-flex items-center gap-1 rounded border bg-card px-1.5 py-0.5">
                  <FileText className="size-3" /> {d}
                </span>
              ))}
            </div>

            <AnimatePresence>
              {q.sending ? (
                <motion.div
                  className="absolute inset-0 flex items-center justify-center rounded-lg bg-card/75"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                >
                  <motion.span
                    className="rounded-md border-2 border-success px-4 py-1.5 text-base font-semibold tracking-tight text-success"
                    initial={{ scale: 1.5, rotate: -12, opacity: 0 }}
                    animate={{ scale: 1, rotate: -5, opacity: 1 }}
                    transition={{ type: "spring", stiffness: 420, damping: 18 }}
                  >
                    Approved &amp; sent
                  </motion.span>
                </motion.div>
              ) : null}
            </AnimatePresence>
          </div>

          <div className="mt-auto flex flex-wrap items-center gap-2 pt-5">
            <button
              type="button"
              onClick={q.approve}
              disabled={q.sending || !q.done}
              className="inline-flex h-8 items-center gap-1.5 rounded-md bg-primary px-3 text-[12px] font-medium text-primary-foreground transition-colors hover:bg-primary/90 disabled:opacity-50"
            >
              <Check className="size-3.5" /> Approve &amp; send
            </button>
            <button
              type="button"
              onClick={q.change}
              disabled={q.sending || q.isRevised || !q.done}
              className="inline-flex h-8 items-center gap-1.5 rounded-md border px-3 text-[12px] font-medium transition-colors hover:bg-muted disabled:opacity-50"
            >
              <Sparkles className="size-3.5" /> {q.isRevised ? "Edited" : current.instruction}
            </button>
            <button
              type="button"
              onClick={q.reject}
              disabled={q.sending}
              className="inline-flex h-8 items-center gap-1.5 rounded-md px-2 text-[12px] text-muted-foreground transition-colors hover:text-foreground disabled:opacity-50"
            >
              <X className="size-3.5" /> Reject
            </button>
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  )
}

function AppMock({ q, interactive }: { q: ApprovalQueue; interactive: boolean }) {
  const waiting = q.queue.length
  return (
    <div
      className={cn(
        "flex size-full overflow-hidden rounded-xl border bg-background text-foreground shadow-[0_40px_80px_-40px_color-mix(in_oklab,var(--ink)_45%,transparent)]",
        !interactive && "pointer-events-none"
      )}
      inert={!interactive}
    >
      <aside className="flex w-[212px] shrink-0 flex-col border-r bg-sidebar p-3" aria-hidden>
        <div className="flex items-center gap-2 px-2 py-2">
          <LogoMark className="size-6" />
          <span className="text-[15px] font-medium tracking-tight">Workspace</span>
        </div>
        <div className="mt-4 space-y-0.5 text-[13px]">
          {[
            { icon: LayoutDashboard, label: "Dashboard", active: true },
            { icon: Inbox, label: "Inbox", count: "24" },
            { icon: PenLine, label: "Drafts", count: String(waiting), hot: waiting > 0 },
            { icon: Bell, label: "Reminders", count: "2" },
            { icon: FileText, label: "Documents" },
            { icon: Plug, label: "Integrations" },
          ].map((item) => (
            <div
              key={item.label}
              className={cn(
                "flex items-center gap-2.5 rounded-md px-2.5 py-1.5",
                item.active
                  ? "bg-card font-medium shadow-[0_1px_2px_0_color-mix(in_oklab,var(--ink)_10%,transparent)] ring-1 ring-border"
                  : "text-muted-foreground"
              )}
            >
              <item.icon className="size-4" />
              <span className="flex-1">{item.label}</span>
              {item.count ? (
                <span className={cn("rounded px-1.5 text-[11px]", item.hot ? "bg-highlight font-medium text-highlight-foreground" : "text-muted-foreground")}>
                  {item.count}
                </span>
              ) : null}
            </div>
          ))}
        </div>
        <div className="mt-auto space-y-1.5 border-t pt-3 text-[12px] text-muted-foreground">
          <p className="px-2 text-[11px]">Connected</p>
          {["asha@northloop.studio", "hello@northloop.studio"].map((email) => (
            <div key={email} className="flex items-center gap-2 px-2">
              <GmailIcon className="size-3.5" />
              <span className="truncate">{email}</span>
            </div>
          ))}
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex h-14 items-center justify-between border-b px-6" aria-hidden>
          <p className="text-[15px] font-medium tracking-tight">Good morning, Asha</p>
          <div className="flex h-8 w-64 items-center gap-2 rounded-md border bg-card px-2.5 text-[12px] text-muted-foreground">
            <Search className="size-3.5" />
            Search mail, notes, documents
          </div>
        </div>

        <div className="grid grid-cols-3 divide-x border-b" aria-hidden>
          {[
            { label: "Drafts to review", value: String(waiting) },
            { label: "Reminders today", value: "2" },
            { label: "Sent today, approved by you", value: String(q.sent) },
          ].map((s) => (
            <div key={s.label} className="px-6 py-3.5">
              <p className="text-[11px] text-muted-foreground">{s.label}</p>
              <p className="mt-0.5 text-2xl font-medium tracking-tight tabular-nums">{s.value}</p>
            </div>
          ))}
        </div>

        <div className="grid min-h-0 flex-1 grid-cols-[1fr_1.25fr]">
          <div className="relative flex flex-col border-r">
            <div className="flex items-center justify-between px-5 pt-4 pb-2">
              <p className="text-[13px] font-medium">
                <span className="mark-highlight">Needs you</span>
              </p>
              <p className="text-[11px] text-muted-foreground" aria-live="polite">
                {waiting > 0 ? `${waiting} waiting` : "All clear"}
              </p>
            </div>
            <ul aria-label="Needs you">
              {q.queue.map((m) => {
                const active = q.current?.id === m.id
                return (
                  <li key={m.id}>
                    <button
                      type="button"
                      onClick={() => q.select(m.id)}
                      aria-current={active}
                      className={cn(
                        "mx-2 flex w-[calc(100%-1rem)] items-center gap-3 rounded-lg px-3 py-2.5 text-left transition-colors",
                        active ? "bg-card ring-1 ring-border" : "hover:bg-card/60"
                      )}
                    >
                      <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-accent text-[11px] font-semibold text-accent-foreground">
                        {m.initials}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="flex items-baseline justify-between gap-2">
                          <span className="truncate text-[13px] font-medium">{m.from}</span>
                          <span className="shrink-0 text-[11px] text-muted-foreground">{m.time}</span>
                        </span>
                        <span className="flex items-center justify-between gap-2">
                          <span className="truncate text-[12px] text-muted-foreground">{m.subject}</span>
                          <span className="shrink-0 rounded border px-1.5 text-[10px] text-muted-foreground">{m.tag}</span>
                        </span>
                      </span>
                    </button>
                  </li>
                )
              })}
            </ul>
            <div className="mt-auto border-t px-5 py-3.5" aria-hidden>
              <p className="text-[12px] font-medium">Reminders</p>
              <div className="mt-2 space-y-1.5 text-[12px]">
                <div className="flex justify-between gap-2"><span>Send quote to Priya Mehta</span><span className="text-muted-foreground">4:00 pm</span></div>
                <div className="flex justify-between gap-2"><span>Follow up on invoice 1038</span><span className="text-muted-foreground">Tomorrow</span></div>
              </div>
            </div>
          </div>

          <div className="relative bg-card px-6 py-5">
            <DraftPanel q={q} className="h-full" />
          </div>
        </div>
      </div>
    </div>
  )
}

export function ProductShowcase() {
  const reduce = useReducedMotion()
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref, { amount: 0.35 })
  const q = useApprovalQueue(inView)
  const [scale, setScale] = useState(1)
  // Below ~70% the mock is too small to click comfortably; use the panel underneath instead
  const interactive = scale > 0.7

  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "start 0.25"] })
  const rotateX = useTransform(scrollYProgress, [0, 1], [18, 0])
  const scaleT = useTransform(scrollYProgress, [0, 1], [0.9, 1])
  const y = useTransform(scrollYProgress, [0, 1], [60, 0])

  return (
    <section id="product" className="scroll-mt-16 py-24 sm:py-32" aria-labelledby="product-title">
      <div className="mx-auto max-w-[88rem] px-4 sm:px-8">
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <p className="section-label">The product</p>
            <h2 id="product-title" className="font-display mt-4 text-[clamp(2.25rem,4.6vw,4rem)]">
              Your morning, already triaged.
            </h2>
          </div>
          <p className="text-[15px] leading-relaxed text-muted-foreground lg:col-span-4 lg:col-start-9 lg:self-end">
            The work is done except for the part that needs you. Try it: pick
            an email, then approve, change, or reject the draft.
          </p>
        </div>

        <div ref={ref} className="mt-14 [perspective:1600px]">
          <motion.div style={reduce ? undefined : { rotateX, scale: scaleT, y, transformOrigin: "50% 0%" }}>
            <ScaledFrame onScale={setScale}>
              <AppMock q={q} interactive={interactive} />
            </ScaledFrame>
          </motion.div>
        </div>

        {!interactive ? (
          <div className="mt-6 rounded-xl border bg-card p-5">
            <DraftPanel q={q} className="min-h-[19rem]" />
          </div>
        ) : null}

      </div>
    </section>
  )
}
