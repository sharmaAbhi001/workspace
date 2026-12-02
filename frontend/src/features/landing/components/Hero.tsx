import { motion, useReducedMotion } from "framer-motion"
import { useSyncExternalStore } from "react"
import { Link } from "react-router-dom"

import { paths } from "@/app/router/paths"
import {
  GmailIcon,
  GoogleCalendarIcon,
  GoogleDocsIcon,
  GoogleIcon,
  TeamsIcon,
  WhatsAppIcon,
} from "@/shared/components/icons/BrandIcons"
import { cn } from "@/shared/lib/utils"

import { InboxField } from "@/shared/components/matrix/InboxField"
import { GATE_AT, LANES } from "@/shared/components/matrix/lanes"
import { RevealText } from "./RevealText"

const SWATCH = ["bg-highlight", "bg-primary", "bg-chart-3", "bg-foreground/35"]
const WIDE = "(min-width: 640px)"

function useWide() {
  return useSyncExternalStore(
    (notify) => {
      const mq = window.matchMedia(WIDE)
      mq.addEventListener("change", notify)
      return () => mq.removeEventListener("change", notify)
    },
    () => window.matchMedia(WIDE).matches,
    () => true
  )
}

export function Hero({ ready = true }: { ready?: boolean }) {
  const reduce = useReducedMotion()
  const wide = useWide()
  const gutter = wide ? 150 : 0
  const fadeIn = (delay: number) =>
    reduce
      ? {}
      : {
          initial: { opacity: 0, y: 10 },
          animate: ready ? { opacity: 1, y: 0 } : { opacity: 0, y: 10 },
          transition: { duration: 0.8, delay, ease: [0.2, 0.7, 0.1, 1] as const },
        }

  return (
    <section className="relative">
      <div className="mx-auto grid max-w-[88rem] gap-10 px-4 pt-14 pb-14 sm:px-8 lg:grid-cols-12 lg:items-end lg:pt-24 lg:pb-20">
        <RevealText
          as="h1"
          immediate
          play={ready}
          text="Every reply drafted. Nothing sent without you."
          className="font-display text-[clamp(3rem,7.6vw,7.25rem)] lg:col-span-8"
        />

        <motion.div className="lg:col-span-4 lg:pb-3" {...fadeIn(0.45)}>
          <p className="max-w-sm text-[15px] leading-relaxed text-muted-foreground">
            Workspace sorts your Gmail and drafts each reply from your own
            pricing and policies. Nothing goes out until you approve it.
          </p>
          <div className="mt-6 flex flex-wrap gap-2">
            <Link
              to={paths.auth}
              className="inline-flex h-10 items-center gap-2 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
            >
              <span className="flex size-5 items-center justify-center rounded-sm bg-white">
                <GoogleIcon className="size-3.5" />
              </span>
              Continue with Google
            </Link>
            <a
              href="#product"
              className="inline-flex h-10 items-center rounded-md border border-foreground/15 px-4 text-sm font-medium transition-colors hover:bg-foreground/5"
            >
              See the product
            </a>
          </div>
        </motion.div>
      </div>

      {/* Full-bleed field */}
      <motion.figure className="relative border-y" {...fadeIn(0.75)}>
        <figcaption className="sr-only">
          Unread mail being sorted into lanes: needs you, clients, billing, and newsletters.
        </figcaption>
        <div className="relative h-[320px] sm:h-[460px]">
          <InboxField
            gutter={gutter}
            className="absolute inset-0 [mask-image:linear-gradient(to_right,transparent,black_7%)]"
          />

          <span className="caption-mono pointer-events-none absolute top-4 left-4 sm:left-8">
            Unread
          </span>
          <span
            className="caption-mono pointer-events-none absolute top-4 hidden -translate-x-1/2 sm:block"
            style={{ left: `calc((100% - 150px) * ${GATE_AT})` }}
          >
            Sorted as it arrives
          </span>

          <ul
            className="absolute inset-y-0 right-0 hidden w-[150px] border-l bg-background/60 backdrop-blur-[2px] sm:block"
            aria-label="Lanes"
          >
            {LANES.map((lane, i) => (
              <li
                key={lane.label}
                className="absolute inset-x-0 flex -translate-y-1/2 items-center gap-2 px-4 text-[12px]"
                style={{ top: `${lane.at * 100}%` }}
              >
                <span className={cn("size-2", SWATCH[i])} aria-hidden />
                <span className={i === 0 ? "font-medium" : "text-muted-foreground"}>
                  {lane.label}
                </span>
              </li>
            ))}
          </ul>
        </div>
        <ul className="flex flex-wrap gap-x-5 gap-y-2 border-t px-4 py-3 text-[12px] sm:hidden" aria-hidden>
          {LANES.map((lane, i) => (
            <li key={lane.label} className="flex items-center gap-2">
              <span className={cn("size-2", SWATCH[i])} />
              <span className={i === 0 ? "font-medium" : "text-muted-foreground"}>{lane.label}</span>
            </li>
          ))}
        </ul>
      </motion.figure>

      <motion.div
        className="mx-auto flex max-w-[88rem] flex-wrap items-center gap-x-6 gap-y-3 px-4 py-5 text-[13px] text-muted-foreground sm:px-8"
        {...fadeIn(0.9)}
      >
        <span className="flex items-center gap-2 text-foreground">
          <GmailIcon className="size-4" />
          Works with Gmail today
          <span className="size-1.5 rounded-full bg-success" aria-hidden />
        </span>
        <span className="flex items-center gap-3">
          On the way
          <span className="flex items-center gap-2.5 opacity-70 grayscale" aria-label="Google Docs, Google Calendar, WhatsApp, Teams">
            <GoogleDocsIcon className="size-4" />
            <GoogleCalendarIcon className="size-4" />
            <WhatsAppIcon className="size-4" />
            <TeamsIcon className="size-4" />
          </span>
        </span>
      </motion.div>
    </section>
  )
}
