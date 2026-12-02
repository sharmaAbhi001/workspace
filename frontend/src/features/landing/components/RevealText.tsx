import { motion, useReducedMotion } from "framer-motion"
import type { ElementType } from "react"

import { cn } from "@/shared/lib/utils"

type RevealTextProps = {
  text: string
  as?: ElementType
  className?: string
  /** delay before the first word, seconds */
  delay?: number
  /** animate on mount instead of on scroll into view */
  immediate?: boolean
  /** with `immediate`, wait until this is true */
  play?: boolean
}

/** Headline whose words rise out of a mask, once. */
export function RevealText({
  text,
  as: Tag = "h2",
  className,
  delay = 0,
  immediate = false,
  play = true,
}: RevealTextProps) {
  const reduce = useReducedMotion()
  const words = text.split(" ")

  if (reduce) return <Tag className={className}>{text}</Tag>

  const trigger = immediate
    ? { animate: play ? "shown" : "hidden" }
    : { whileInView: "shown", viewport: { once: true, amount: 0.6 } }

  return (
    <Tag className={cn(className)} aria-label={text}>
      <motion.span
        className="inline"
        initial="hidden"
        {...trigger}
        transition={{ staggerChildren: 0.045, delayChildren: delay }}
        aria-hidden
      >
        {words.map((word, i) => (
          <span key={`${word}-${i}`} className="inline-block overflow-hidden pb-[0.08em] align-top -mb-[0.08em]">
            <motion.span
              className="inline-block"
              variants={{
                hidden: { y: "105%" },
                shown: { y: "0%", transition: { duration: 0.75, ease: [0.2, 0.7, 0.1, 1] } },
              }}
            >
              {word}
              {i < words.length - 1 ? " " : ""}
            </motion.span>
          </span>
        ))}
      </motion.span>
    </Tag>
  )
}
