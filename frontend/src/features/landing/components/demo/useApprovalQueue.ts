import { useReducedMotion } from "framer-motion"
import { useEffect, useState } from "react"

import { useSound } from "@/shared/sound/SoundProvider"

export type DemoEmail = {
  id: string
  from: string
  initials: string
  time: string
  subject: string
  body: string
  tag: string
  draft: string
  instruction: string
  revised: string
  sources: string[]
}

export const DEMO_EMAILS: DemoEmail[] = [
  {
    id: "rahul",
    from: "Rahul Sharma",
    initials: "RS",
    time: "9:12",
    subject: "Pricing for 10 seats",
    body: "Hi, could you share pricing for 10 seats and whether onboarding is included this quarter?",
    tag: "Sales",
    draft:
      "Hi Rahul, thanks for reaching out. For 10 seats the team plan is $49 per user each month, and onboarding is included this quarter. Happy to send a formal quote.",
    instruction: "Make it formal",
    revised:
      "Dear Rahul, thank you for your enquiry. For a team of 10, our plan is $49 per user per month, with onboarding included this quarter. I would be glad to prepare a formal quote.",
    sources: ["Pricing sheet.pdf", "Onboarding FAQ.docx"],
  },
  {
    id: "priya",
    from: "Priya Mehta",
    initials: "PM",
    time: "8:47",
    subject: "Can we move Thursday's call?",
    body: "Something came up on Thursday. Would Friday morning work instead?",
    tag: "Scheduling",
    draft:
      "Hi Priya, no problem at all. Friday at 11:00 works on my side. I'll send an updated invite once you confirm.",
    instruction: "Offer two times",
    revised:
      "Hi Priya, no problem at all. I'm free Friday at 10:00 or 11:30, whichever suits you. I'll update the invite once you pick one.",
    sources: ["Your calendar"],
  },
  {
    id: "ankit",
    from: "Ankit Rao",
    initials: "AR",
    time: "8:02",
    subject: "Invoice 1042: payment sent",
    body: "Just confirming we paid invoice 1042 this morning. Can you check it arrived?",
    tag: "Billing",
    draft:
      "Hi Ankit, thanks for letting me know. The payment for invoice 1042 has arrived, and a receipt is on its way to you.",
    instruction: "Keep it shorter",
    revised: "Hi Ankit, payment for invoice 1042 received. Receipt is on its way. Thank you!",
    sources: ["Invoices.xlsx"],
  },
  {
    id: "lena",
    from: "Lena Kraus",
    initials: "LK",
    time: "Mon",
    subject: "Feedback on the new proposal",
    body: "We liked the proposal. Could you confirm the timeline still starts in January?",
    tag: "Clients",
    draft:
      "Hi Lena, great to hear. Yes, the timeline still starts the first week of January, as in section 3 of the proposal.",
    instruction: "Add next steps",
    revised:
      "Hi Lena, great to hear. Yes, we still start the first week of January. Next step: I'll send the contract this week for signature.",
    sources: ["Proposal-v2.pdf"],
  },
]

function useTypewriter(text: string, enabled: boolean) {
  const [count, setCount] = useState(enabled ? 0 : text.length)

  useEffect(() => {
    if (!enabled) {
      setCount(text.length)
      return
    }
    setCount(0)
    let frame = 0
    const start = performance.now()
    const duration = Math.min(1300, text.length * 8)
    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / duration)
      setCount(Math.round(progress * text.length))
      if (progress < 1) frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [text, enabled])

  return { shown: text.slice(0, count), done: count >= text.length }
}

/** State for the interactive approval demo. */
export function useApprovalQueue(active: boolean) {
  const reduce = useReducedMotion()
  const { chime } = useSound()
  const [queue, setQueue] = useState(DEMO_EMAILS)
  const [selectedId, setSelectedId] = useState(DEMO_EMAILS[0]!.id)
  const [revised, setRevised] = useState<string[]>([])
  const [sending, setSending] = useState(false)
  const [sent, setSent] = useState(0)

  const current = queue.find((e) => e.id === selectedId) ?? queue[0] ?? null
  const isRevised = current ? revised.includes(current.id) : false
  const text = current ? (isRevised ? current.revised : current.draft) : ""
  const { shown, done } = useTypewriter(text, active && !reduce)

  const remove = (id: string) => {
    setQueue((q) => {
      const next = q.filter((e) => e.id !== id)
      const idx = q.findIndex((e) => e.id === id)
      const following = next[idx] ?? next[idx - 1]
      if (following) setSelectedId(following.id)
      return next
    })
  }

  return {
    queue,
    current,
    isRevised,
    shown,
    done,
    sending,
    sent,
    select: (id: string) => {
      if (sending || id === selectedId) return
      chime("select")
      setSelectedId(id)
    },
    approve: () => {
      if (!current || sending || !done) return
      chime("approve")
      setSending(true)
      window.setTimeout(
        () => {
          remove(current.id)
          setSent((n) => n + 1)
          setSending(false)
        },
        reduce ? 0 : 800
      )
    },
    change: () => {
      if (!current || isRevised || !done) return
      setRevised((r) => [...r, current.id])
    },
    reject: () => {
      if (!current || sending) return
      chime("reject")
      remove(current.id)
    },
    reset: () => {
      setQueue(DEMO_EMAILS)
      setSelectedId(DEMO_EMAILS[0]!.id)
      setRevised([])
      setSent(0)
    },
  }
}

export type ApprovalQueue = ReturnType<typeof useApprovalQueue>
