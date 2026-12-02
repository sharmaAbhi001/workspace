import { AnimatePresence, motion } from "framer-motion"
import { Plus } from "lucide-react"
import { useId, useState } from "react"

import { cn } from "@/shared/lib/utils"

const principles = [
  ["Drafts,", "not decisions."],
  ["Your voice,", "not a template."],
  ["Your facts,", "not guesses."],
  ["Approval,", "not autopilot."],
]

const faqs = [
  { q: "Does it send emails automatically?", a: "No. Workspace drafts replies for you, but nothing is sent until you approve it." },
  { q: "Which email providers are supported?", a: "Gmail works today. Outlook support is planned." },
  { q: "Can I connect more than one account?", a: "Yes. Connect every Gmail account you manage and see them in one place." },
  { q: "What happens to my data if I disconnect?", a: "Workspace stops accessing that account as soon as you disconnect it." },
  { q: "Which documents can I upload?", a: "Business documents such as pricing sheets, FAQs, and policies, so replies use your real details." },
  { q: "How much does Workspace cost?", a: "Pricing is coming soon." },
]

export function Faq() {
  const [open, setOpen] = useState<number | null>(0)
  const baseId = useId()

  return (
    <section id="faq" className="scroll-mt-16 py-24 sm:py-36">
      <div className="mx-auto grid max-w-[88rem] gap-14 px-4 sm:px-8 lg:grid-cols-12 lg:gap-10">
        <div className="lg:col-span-5">
          <p className="section-label">FAQ</p>
          <ul className="font-display mt-4 space-y-1 text-[clamp(1.75rem,3.2vw,2.75rem)]">
            {principles.map(([lead, rest]) => (
              <li key={lead}>
                {lead} <span className="text-muted-foreground/75">{rest}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="border-t lg:col-span-6 lg:col-start-7">
          {faqs.map((item, i) => {
            const isOpen = open === i
            const panelId = `${baseId}-panel-${i}`
            const buttonId = `${baseId}-button-${i}`
            return (
              <div key={item.q} className="border-b">
                <h3>
                  <button
                    id={buttonId}
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => setOpen(isOpen ? null : i)}
                    className={cn(
                      "flex w-full items-center justify-between gap-6 py-5 text-left text-[15px] transition-colors",
                      isOpen ? "text-foreground" : "text-muted-foreground hover:text-foreground"
                    )}
                  >
                    {item.q}
                    <span
                      className={cn(
                        "flex size-7 shrink-0 items-center justify-center rounded-full border transition-[transform,background-color,color] duration-300",
                        isOpen && "rotate-45 bg-foreground text-background"
                      )}
                    >
                      <Plus className="size-3.5" />
                    </span>
                  </button>
                </h3>
                <AnimatePresence initial={false}>
                  {isOpen ? (
                    <motion.div
                      id={panelId}
                      role="region"
                      aria-labelledby={buttonId}
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.35, ease: [0.2, 0.7, 0.1, 1] }}
                      className="overflow-hidden"
                    >
                      <p className="max-w-lg pb-6 text-sm leading-relaxed text-muted-foreground">{item.a}</p>
                    </motion.div>
                  ) : null}
                </AnimatePresence>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
