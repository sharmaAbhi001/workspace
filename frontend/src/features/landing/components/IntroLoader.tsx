import { motion } from "framer-motion"
import { useEffect, useState } from "react"

import { LogoMark } from "@/shared/components/brand/Logo"

const START = 128
const MIN_MS = 1500
const SEEN_KEY = "workspace-intro-seen"

export function shouldShowIntro() {
  if (typeof window === "undefined") return false
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return false
  try {
    return sessionStorage.getItem(SEEN_KEY) !== "1"
  } catch {
    return true
  }
}

/**
 * First-visit loader: the unread count runs down to inbox zero while fonts
 * load, the zero turns highlighter yellow, then the panel lifts away.
 */
export function IntroLoader({ onDone }: { onDone: () => void }) {
  const [count, setCount] = useState(START)
  const [leaving, setLeaving] = useState(false)

  useEffect(() => {
    let raf = 0
    let fontsReady = false
    void document.fonts?.ready.then(() => {
      fontsReady = true
    })
    const start = performance.now()
    const tick = (now: number) => {
      const elapsed = now - start
      // Ease out: fast at first, settling into zero
      const k = Math.min(1, elapsed / MIN_MS)
      const eased = 1 - Math.pow(1 - k, 3)
      const value = Math.round(START * (1 - eased))
      setCount(value)
      if (k < 1 || !fontsReady) {
        raf = requestAnimationFrame(tick)
      } else {
        window.setTimeout(() => setLeaving(true), 380)
      }
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [])

  const digits = String(count).padStart(3, "0")
  const firstSignificant = digits.search(/[1-9]/)
  const done = count === 0

  return (
    <motion.div
      className="fixed inset-0 z-[100] flex flex-col bg-ink text-ink-foreground"
      initial={{ clipPath: "inset(0 0 0% 0)" }}
      animate={leaving ? { clipPath: "inset(0 0 100% 0)" } : { clipPath: "inset(0 0 0% 0)" }}
      transition={{ duration: 0.8, ease: [0.76, 0, 0.24, 1] }}
      onAnimationComplete={() => {
        if (!leaving) return
        try {
          sessionStorage.setItem(SEEN_KEY, "1")
        } catch {
          /* fine */
        }
        onDone()
      }}
      role="status"
      aria-label="Loading Workspace"
    >
      <div className="flex items-center justify-between px-4 py-5 sm:px-8">
        <span className="flex items-center gap-2">
          <LogoMark className="size-6 [&_rect:first-child]:fill-ink-foreground [&_rect:nth-child(2)]:stroke-ink" />
          <span className="text-[15px] font-medium tracking-tight">Workspace</span>
        </span>
        <span className="text-[13px] text-ink-foreground/65">Sorting your inbox</span>
      </div>

      <div className="mt-auto px-4 pb-8 sm:px-8 sm:pb-10">
        <p className="text-sm text-ink-foreground/65">{done ? "Inbox zero" : "Unread"}</p>
        <p
          className="font-display mt-2 text-[clamp(6rem,22vw,18rem)] leading-[0.8] tabular-nums"
          aria-hidden
        >
          {digits.split("").map((d, i) => {
            const leading = !done && (firstSignificant === -1 || i < firstSignificant)
            const isLastZero = done && i === 2
            return (
              <span
                key={i}
                className={
                  isLastZero
                    ? "text-highlight transition-colors duration-300"
                    : leading || (done && i < 2)
                      ? "text-ink-foreground/20"
                      : "text-ink-foreground"
                }
              >
                {d}
              </span>
            )
          })}
        </p>
        <div className="mt-6 h-px w-full bg-ink-foreground/15">
          <div
            className="h-px bg-ink-foreground transition-[width] duration-100"
            style={{ width: `${((START - count) / START) * 100}%` }}
          />
        </div>
      </div>
    </motion.div>
  )
}
