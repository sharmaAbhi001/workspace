import { useCallback } from "react"

import { cn } from "@/shared/lib/utils"

import { GATE_AT, LANES, SPLIT_AT } from "./lanes"
import { hash, useDotCanvas, type DotFrame } from "./useDotCanvas"

// 4x4 ordered-dither thresholds
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(
  (n) => (n + 0.5) / 16
)

function smooth(k: number) {
  const c = Math.min(1, Math.max(0, k))
  return c * c * (3 - 2 * c)
}

function lerp(a: number, b: number, k: number) {
  return a + (b - a) * k
}

/** Smooth value noise in [0,1) */
function vnoise(x: number, y: number, z: number) {
  const xi = Math.floor(x)
  const yi = Math.floor(y)
  const zi = Math.floor(z)
  const xf = smooth(x - xi)
  const yf = smooth(y - yi)
  const zf = smooth(z - zi)
  const c = (dx: number, dy: number, dz: number) => hash(xi + dx, yi + dy, zi + dz)
  return lerp(
    lerp(lerp(c(0, 0, 0), c(1, 0, 0), xf), lerp(c(0, 1, 0), c(1, 1, 0), xf), yf),
    lerp(lerp(c(0, 0, 1), c(1, 0, 1), xf), lerp(c(0, 1, 1), c(1, 1, 1), xf), yf),
    zf
  )
}

function fbm(x: number, y: number, z: number) {
  return 0.62 * vnoise(x, y, z) + 0.38 * vnoise(x * 2.1 + 17, y * 2.1 + 9, z * 1.7)
}

type InboxFieldProps = {
  className?: string
  /** px kept free on the right for the lane legend */
  gutter?: number
}

/**
 * Unread mail arrives as a churning halftone plume, packs tight at the sorting
 * gate, and leaves as four lanes of message blocks. "Needs you" ends in a
 * glowing tray.
 */
export function InboxField({ className, gutter = 0 }: InboxFieldProps) {
  const draw = useCallback(
    (f: DotFrame) => {
      const { cols: allCols, rows, t, colors, dot, pointer, pitch } = f
      const cols = Math.max(10, allCols - Math.ceil(gutter / pitch))
      if (allCols <= 0 || rows <= 0) return

      const px = pointer.active ? pointer.x / pitch : -999
      const py = pointer.active ? pointer.y / pitch : -999
      const gateCol = Math.round(GATE_AT * cols)
      const lastRow = rows - 1
      const laneColor = [colors.highlight, colors.primary, colors.primarySoft, colors.ink]
      const laneMax = [1, 1, 0.9, 0.34]
      const scanRow = (t * 12) % (rows + 12) - 6

      for (let c = 0; c < cols; c++) {
        const u = c / cols
        for (let r = 0; r < rows; r++) {
          const v = r / lastRow
          const lens = Math.max(0, 1 - Math.hypot(c - px, r - py) / 8)

          if (u < SPLIT_AT) {
            // Plume
            const k = smooth(u / SPLIT_AT)
            const cy = 0.5 + 0.08 * Math.sin(u * 5.2 - t * 0.5) * (1 - k)
            const half = lerp(0.5, 0.05, k)
            const dist = Math.abs(v - cy) / half
            if (dist >= 1) {
              if (c === gateCol) dot(c, r, colors.primary, 0.15)
              continue
            }
            const env = 1 - dist * dist
            const n = fbm(c * 0.085 - t * 1.1, r * 0.13, t * 0.18)
            let d = env * Math.min(1, Math.max(0, (n - 0.26) * 2)) * lerp(0.8, 1.7, k)
            d += smooth((k - 0.72) / 0.28) * env * 0.7 + lens * 0.7
            if (d <= BAYER[(r % 4) * 4 + (c % 4)]! * 0.85) {
              if (c === gateCol) dot(c, r, colors.primary, 0.15)
              continue
            }
            const strength = Math.min(1, d)
            // Halftone: denser mail draws larger, darker dots
            const scale = 0.42 + 0.58 * strength
            const toAccent = smooth((k - 0.66) / 0.34)
            if (lens > 0.25 || hash(c, r, 21) < toAccent) {
              dot(c, r, toAccent > 0.85 ? colors.primary : colors.primarySoft, 0.55 + 0.45 * strength, scale)
            } else {
              dot(c, r, colors.ink, 0.12 + 0.72 * strength * strength, scale)
            }
            continue
          }

          // Lanes
          const k = smooth((u - SPLIT_AT) / 0.17)
          let drawn = false
          for (let i = 0; i < LANES.length; i++) {
            const lane = LANES[i]!
            const center = lerp(0.5, lane.at, k) * lastRow
            if (Math.abs(r - center) > lane.thickness / 2) continue
            const x = c - t * lane.speed * 3.2
            const slot = Math.floor(x / 7)
            const within = x - slot * 7
            const length = 3 + Math.floor(hash(slot, i, 5) * 4)
            const inBlock = hash(slot, i, 9) >= 0.08 && within < length
            const inCurve = k < 1 && hash(c, r, 3) < 0.9 - k * 0.55
            if (inBlock) {
              // bright leading edge, fading tail
              const head = within / Math.max(1, length - 1)
              dot(c, r, laneColor[i]!, laneMax[i]! * (0.4 + 0.6 * head))
              drawn = true
            } else if (inCurve || lens > 0.4) {
              dot(c, r, laneColor[i]!, laneMax[i]! * 0.75, 0.8)
              drawn = true
            }
            if (drawn) break
          }
          if (drawn) continue

          // Tray at the end of "Needs you"
          if (u > 0.93) {
            const center = LANES[0].at * lastRow
            const dy = Math.abs(r - center)
            if (dy <= 3) {
              const pulse = 0.5 + 0.5 * Math.sin(t * 2.2 - (1 - u) * 30)
              dot(c, r, colors.highlight, (0.35 + 0.65 * pulse) * (1 - dy / 4.5))
              continue
            }
          }

          if (c === gateCol) {
            const scan = Math.max(0, 1 - Math.abs(r - scanRow) / 5)
            dot(c, r, colors.primary, 0.15 + 0.75 * scan)
          }
        }
      }
    },
    [gutter]
  )

  const ref = useDotCanvas(draw, { cell: 5, gap: 2, staticTime: 4, fps: 30 })

  return <canvas ref={ref} className={cn("block size-full", className)} aria-hidden />
}
