import { useCallback, useRef, type MutableRefObject } from "react"

import { cn } from "@/shared/lib/utils"

import { hash, useDotCanvas, type DotFrame, type DotPalette } from "./useDotCanvas"

type Target = { x: number; y: number; color: keyof DotPalette; alpha: number }
type Layout = { key: string; stages: Target[][]; count: number }

const COUNT = 900
// Share of mail per lane: needs you, clients, billing, newsletters
const LANE_SHARE = [0.12, 0.34, 0.2, 0.34]
const LANE_COLOR: (keyof DotPalette)[] = ["highlight", "primary", "primarySoft", "ink"]
const LANE_ALPHA = [1, 1, 0.95, 0.35]

function smooth(k: number) {
  const c = Math.min(1, Math.max(0, k))
  return c * c * (3 - 2 * c)
}

function laneOf(i: number) {
  const r = hash(i, 41)
  let acc = 0
  for (let l = 0; l < LANE_SHARE.length; l++) {
    acc += LANE_SHARE[l]!
    if (r < acc) return l
  }
  return 3
}

function buildLayout(cols: number, rows: number): Layout {
  const cx = cols / 2
  const cy = rows / 2
  const lanes = Array.from({ length: COUNT }, (_, i) => laneOf(i))

  // Stage 0: a churning cloud of unread mail
  const read: Target[] = lanes.map((_, i) => {
    const a = hash(i, 1) * Math.PI * 2
    // Denser toward the middle, like a pile of unread mail
    const r = Math.pow(hash(i, 2), 0.7) * Math.min(cols, rows) * 0.42
    return { x: cx + Math.cos(a) * r * 1.15, y: cy + Math.sin(a) * r, color: "ink", alpha: 0.25 + 0.65 * hash(i, 3) }
  })

  // Stage 1: packed into lanes, bar-chart style, in message-sized blocks
  const laneY = [0.2, 0.4, 0.6, 0.8].map((v) => Math.round(v * rows) - 2)
  const filled = [0, 0, 0, 0]
  const thickness = 5
  const x0 = Math.round(cols * 0.1)
  const sort: Target[] = lanes.map((lane) => {
    const j = filled[lane]!++
    const col = Math.floor(j / thickness)
    const x = x0 + col + Math.floor(col / 5)
    return { x, y: laneY[lane]! + (j % thickness), color: LANE_COLOR[lane]!, alpha: LANE_ALPHA[lane]! }
  })

  // Stage 2: the important mail becomes a draft card; the rest is filed away
  const lineLens = [0.45, 0.92, 0.86, 0.95, 0.7, 0.88, 0.62, 0.9, 0.4]
  const w = Math.round(cols * 0.72)
  const h = Math.min(Math.round(rows * 0.7), 6 + lineLens.length * 3)
  const left = Math.round(cx - w / 2)
  const top = Math.round(cy - h / 2) - 2
  const card: Omit<Target, "alpha">[] = []
  for (let x = 0; x < w; x++) {
    card.push({ x: left + x, y: top, color: "ink" }, { x: left + x, y: top + h, color: "ink" })
  }
  for (let y = 1; y < h; y++) {
    card.push({ x: left, y: top + y, color: "ink" }, { x: left + w - 1, y: top + y, color: "ink" })
  }
  lineLens.forEach((len, li) => {
    const y = top + 4 + li * 3
    if (y >= top + h - 2) return
    const n = Math.floor((w - 8) * len)
    for (let x = 0; x < n; x++) {
      if (hash(x, li, 7) < 0.12) continue
      // line 0 is the sender; a phrase on line 3 is the price pulled from a document
      const color: keyof DotPalette = li === 0 ? "primary" : li === 3 && x > n * 0.35 && x < n * 0.7 ? "highlight" : "ink"
      card.push({ x: left + 4 + x, y, color })
    }
  })
  // Prefer "needs you" and "clients" mail for the card so the motion reads as cause and effect
  const order = lanes.map((l, i) => ({ i, k: (l <= 1 ? 0 : 1) + hash(i, 9) * 0.5 })).sort((a, b) => a.k - b.k).map((o) => o.i)
  const draft: Target[] = new Array(COUNT)
  const filedRows = 4
  const filedCols = Math.ceil(Math.max(1, COUNT - card.length) / filedRows)
  let filed = 0
  order.forEach((i, rank) => {
    if (rank < card.length) {
      const c = card[rank]!
      draft[i] = { ...c, alpha: c.color === "ink" ? (c.y === top || c.y === top + h || c.x === left || c.x === left + w - 1 ? 0.9 : 0.6) : 1 }
    } else {
      const k = filed++
      // Filed away: a tidy block under the card
      draft[i] = { x: left + (k % filedCols), y: top + h + 4 + Math.floor(k / filedCols), color: "ink", alpha: 0.2 }
    }
  })

  // Stage 3: the card collapses into a check mark inside a ring
  const s = Math.min(cols, rows) * 0.2
  const check: { x: number; y: number }[] = []
  const seg = (ax: number, ay: number, bx: number, by: number) => {
    const n = Math.ceil(Math.hypot(bx - ax, by - ay) * 1.6)
    for (let k = 0; k <= n; k++) {
      const x = ax + ((bx - ax) * k) / n
      const y = ay + ((by - ay) * k) / n
      for (let t = -1; t <= 1; t++) check.push({ x: Math.round(x), y: Math.round(y + t) })
    }
  }
  seg(cx - s, cy - 1, cx - s * 0.3, cy + s * 0.7 - 1)
  seg(cx - s * 0.3, cy + s * 0.7 - 1, cx + s * 1.05, cy - s * 0.8 - 1)
  const ringR = s * 1.75
  const approve: Target[] = new Array(COUNT)
  let ringIdx = 0
  const ringCount = Math.max(1, card.length - check.length)
  order.forEach((i, rank) => {
    if (rank < check.length) {
      approve[i] = { ...check[rank]!, color: "primary", alpha: 1 }
    } else if (rank < card.length) {
      const a = (ringIdx++ / ringCount) * Math.PI * 2
      approve[i] = { x: Math.round(cx + Math.cos(a) * ringR), y: Math.round(cy - 1 + Math.sin(a) * ringR), color: "highlight", alpha: 0.9 }
    } else {
      // Filed mail drops to the bottom edge, clear of the ring
      const d = draft[i]!
      approve[i] = { ...d, y: d.y + (rows - 6 - (top + h + 4)) }
    }
  })

  return { key: `${cols}x${rows}`, stages: [read, sort, draft, approve], count: COUNT }
}

/** Scroll-driven: `progress` (0 to 1) moves the dots through read, sort, draft, approve. */
export function StoryField({
  progress,
  className,
}: {
  progress: MutableRefObject<number>
  className?: string
}) {
  const layout = useRef<Layout | null>(null)
  const calm = useRef(
    typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches
  )

  const draw = useCallback(
    (f: DotFrame) => {
      const { cols, rows, t, colors, dot } = f
      if (cols < 10 || rows < 10) return
      const key = `${cols}x${rows}`
      if (layout.current?.key !== key) layout.current = buildLayout(cols, rows)
      const L = layout.current
      const stage = Math.min(3, Math.max(0, progress.current * 4 - 0.5))
      const a = Math.min(2, Math.floor(stage))
      const frac = stage - a
      // Hold each state for a while, then move
      const local = smooth((frac - 0.2) / 0.6)
      const drift = calm.current ? 0 : 1 - smooth(stage / 0.7)

      for (let i = 0; i < L.count; i++) {
        const A = L.stages[a]![i]!
        const B = L.stages[a + 1]![i]!
        const seed = hash(i, 5)
        const e = smooth(local * 1.5 - seed * 0.5)
        let x = A.x + (B.x - A.x) * e
        let y = A.y + (B.y - A.y) * e
        if (drift > 0) {
          x += Math.sin(t * 0.9 + seed * 20) * 1.6 * drift
          y += Math.cos(t * 0.7 + seed * 13) * 1.2 * drift
        }
        const T = e < 0.5 ? A : B
        const alpha = A.alpha + (B.alpha - A.alpha) * e
        dot(Math.round(x), Math.round(y), colors[T.color], alpha)
      }
    },
    [progress]
  )

  const ref = useDotCanvas(draw, { cell: 6, gap: 2, staticTime: 1, fps: 60, userDriven: true })
  return <canvas ref={ref} className={cn("block size-full", className)} aria-hidden />
}
