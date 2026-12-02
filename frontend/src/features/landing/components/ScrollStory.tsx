import { useMotionValueEvent, useScroll } from "framer-motion"
import { useRef, useState } from "react"

import { StoryField } from "@/shared/components/matrix/StoryField"
import { cn } from "@/shared/lib/utils"

const steps = [
  { title: "Read", text: "New mail in every inbox you connect is read the moment it arrives." },
  { title: "Sort", text: "Each email lands in a lane. The few that need a decision rise to the top." },
  { title: "Draft", text: "A reply is written from the thread, quoting prices and policies from your own documents." },
  { title: "Approve", text: "You approve it, ask for a change, or reject it. Nothing is sent until you do." },
]

export function ScrollStory() {
  const ref = useRef<HTMLElement>(null)
  const progress = useRef(0)
  const [active, setActive] = useState(0)
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] })

  useMotionValueEvent(scrollYProgress, "change", (v) => {
    progress.current = v
    const next = Math.min(3, Math.max(0, Math.floor(v * 4)))
    setActive((cur) => (cur === next ? cur : next))
  })

  return (
    <section id="how" ref={ref} className="relative h-[400svh] border-t" aria-labelledby="how-title">
      <div className="sticky top-0 flex h-svh flex-col overflow-hidden lg:grid lg:grid-cols-12">
        {/* Text */}
        <div className="order-2 flex flex-col justify-center px-4 pb-10 sm:px-8 lg:order-1 lg:col-span-5 lg:pb-0">
          <p className="section-label">How it works</p>
          <h2 id="how-title" className="font-display mt-3 text-[clamp(2rem,3.6vw,3.25rem)]">
            How a reply gets made.
          </h2>

          <ol className="relative mt-8 lg:mt-12">
            <span aria-hidden className="absolute top-3 bottom-16 left-[11px] hidden w-px bg-border lg:block">
              <span
                className="absolute inset-x-0 top-0 bg-foreground transition-[height] duration-500"
                style={{ height: `${(active / 3) * 100}%` }}
              />
            </span>
            {steps.map((step, i) => {
              const on = i === active
              const done = i < active
              return (
                <li
                  key={step.title}
                  className={cn(
                    "relative gap-4 transition-opacity duration-500 lg:flex lg:pb-8 lg:last:pb-0",
                    on ? "flex opacity-100" : "hidden lg:flex lg:opacity-35"
                  )}
                  aria-current={on ? "step" : undefined}
                >
                  <span
                    className={cn(
                      "relative z-10 mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold ring-4 ring-background transition-colors duration-500",
                      on || done ? "bg-foreground text-background" : "border bg-background"
                    )}
                  >
                    {i + 1}
                  </span>
                  <div>
                    <h3 className="text-xl font-medium tracking-tight">{step.title}</h3>
                    <p className="mt-1.5 max-w-sm text-[15px] leading-relaxed text-muted-foreground">{step.text}</p>
                  </div>
                </li>
              )
            })}
          </ol>
        </div>

        {/* Field */}
        <div className="relative order-1 min-h-0 flex-1 lg:order-2 lg:col-span-7 lg:border-l">
          <StoryField progress={progress} className="absolute inset-0" />
        </div>
      </div>
    </section>
  )
}
