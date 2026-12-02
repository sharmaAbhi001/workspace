import { useCallback, useRef } from "react"

import { cn } from "@/shared/lib/utils"

import { useDotCanvas, type DotFrame } from "./useDotCanvas"

// Hand-built 5x7 bitmap font: crisp at any size, unlike rasterised outlines
const GLYPHS: Record<string, string[]> = {
  A: ["01110", "10001", "10001", "11111", "10001", "10001", "10001"],
  D: ["11110", "10001", "10001", "10001", "10001", "10001", "11110"],
  E: ["11111", "10000", "10000", "11110", "10000", "10000", "11111"],
  F: ["11111", "10000", "10000", "11110", "10000", "10000", "10000"],
  G: ["01111", "10000", "10000", "10011", "10001", "10001", "01111"],
  H: ["10001", "10001", "10001", "11111", "10001", "10001", "10001"],
  I: ["11111", "00100", "00100", "00100", "00100", "00100", "11111"],
  L: ["10000", "10000", "10000", "10000", "10000", "10000", "11111"],
  N: ["10001", "11001", "10101", "10011", "10001", "10001", "10001"],
  O: ["01110", "10001", "10001", "10001", "10001", "10001", "01110"],
  P: ["11110", "10001", "10001", "11110", "10000", "10000", "10000"],
  R: ["11110", "10001", "10001", "11110", "10100", "10010", "10001"],
  S: ["01111", "10000", "10000", "01110", "00001", "00001", "11110"],
  T: ["11111", "00100", "00100", "00100", "00100", "00100", "00100"],
  V: ["10001", "10001", "10001", "10001", "10001", "01010", "00100"],
  Y: ["10001", "10001", "01010", "00100", "00100", "00100", "00100"],
  " ": ["000", "000", "000", "000", "000", "000", "000"],
  // phrase separator, drawn in the highlight color
  "*": ["00000", "00000", "01110", "01110", "01110", "00000", "00000"],
}

type Strip = { cols: number; on: Uint8Array; accent: Uint8Array }

/** Lays the phrases out as one long 7-row strip of font pixels. */
function layout(text: string): Strip {
  const columns: { bits: number[]; accent: boolean }[] = []
  for (const ch of text.toUpperCase()) {
    const g = GLYPHS[ch] ?? GLYPHS[" "]!
    const width = g[0]!.length
    for (let x = 0; x < width; x++) {
      columns.push({ bits: g.map((row) => (row[x] === "1" ? 1 : 0)), accent: ch === "*" })
    }
    columns.push({ bits: [0, 0, 0, 0, 0, 0, 0], accent: false })
  }
  const on = new Uint8Array(columns.length * 7)
  const accent = new Uint8Array(columns.length * 7)
  columns.forEach((c, x) => c.bits.forEach((b, y) => {
    on[y * columns.length + x] = b
    accent[y * columns.length + x] = c.accent ? 1 : 0
  }))
  return { cols: columns.length, on, accent }
}

/** Large dot-matrix words scrolling sideways. */
export function PixelMarquee({
  phrases,
  className,
  speed = 14,
}: {
  phrases: string[]
  className?: string
  /** dots per second */
  speed?: number
}) {
  const strip = useRef<Strip | null>(null)

  const draw = useCallback(
    (f: DotFrame) => {
      const { cols, rows, t, dot, colors } = f
      strip.current ??= layout(phrases.join("  *  ") + "  *  ")
      const s = strip.current
      // Each font pixel is a square block of dots
      const scale = Math.max(2, Math.floor((rows - 2) / 7))
      const top = Math.floor((rows - scale * 7) / 2)
      const offset = Math.floor(t * speed)
      const total = s.cols * scale
      for (let c = 0; c < cols; c++) {
        const gx = (((c + offset) % total) + total) % total
        const fx = Math.floor(gx / scale)
        for (let fy = 0; fy < 7; fy++) {
          const idx = fy * s.cols + fx
          if (!s.on[idx]) continue
          const accent = s.accent[idx]
          for (let k = 0; k < scale; k++) {
            dot(c, top + fy * scale + k, accent ? colors.highlight : colors.ink, accent ? 1 : 0.92)
          }
        }
      }
    },
    [phrases, speed]
  )

  const ref = useDotCanvas(draw, { cell: 4, gap: 1, staticTime: 1, fps: 30 })
  return <canvas ref={ref} className={cn("block size-full", className)} aria-hidden />
}
