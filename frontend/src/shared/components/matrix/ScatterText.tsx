import { useCallback, useRef } from "react"

import { cn } from "@/shared/lib/utils"

import { hash, useDotCanvas, type DotFrame } from "./useDotCanvas"

type Particle = { hx: number; hy: number; dx: number; dy: number; vx: number; vy: number; seed: number }

function rasterize(text: string, maxRows: number, maxCols: number) {
  const canvas = document.createElement("canvas")
  const ctx = canvas.getContext("2d")!
  let rows = maxRows
  let width = 0
  let data: Uint8ClampedArray = new Uint8ClampedArray()
  // Shrink until the word fits the available columns
  for (; rows >= 8; rows -= 2) {
    const font = `600 ${Math.round(rows * 1.28)}px "Geist Variable", system-ui, sans-serif`
    ctx.font = font
    width = Math.ceil(ctx.measureText(text).width) + 2
    if (width <= maxCols) {
      canvas.width = width
      canvas.height = rows
      ctx.font = font
      ctx.textBaseline = "alphabetic"
      ctx.fillStyle = "#000"
      ctx.fillText(text, 0, Math.round(rows * 0.94))
      data = ctx.getImageData(0, 0, width, rows).data
      break
    }
  }
  const cells: [number, number][] = []
  for (let y = 0; y < rows; y++)
    for (let x = 0; x < width; x++) if (data[(y * width + x) * 4 + 3]! > 120) cells.push([x, y])
  return { cells, width, rows }
}

/**
 * A word drawn in dots. Each dot is on a spring: the pointer pushes dots away
 * and they settle back home. Dots in motion tint blue, far-flung ones yellow.
 */
export function ScatterText({ text, className }: { text: string; className?: string }) {
  const particles = useRef<Particle[]>([])
  const key = useRef("")

  const draw = useCallback(
    (f: DotFrame) => {
      const { cols, rows, t, dt, colors, dot, pointer, pitch } = f
      const k = `${cols}x${rows}`
      if (key.current !== k) {
        key.current = k
        const glyph = rasterize(text, Math.floor(rows * 0.78), Math.floor(cols * 0.92))
        const ox = Math.floor((cols - glyph.width) / 2)
        const oy = Math.floor((rows - glyph.rows) / 2)
        particles.current = glyph.cells.map(([x, y], i) => ({
          hx: x + ox,
          hy: y + oy,
          // Start scattered so the word assembles itself on load
          dx: (hash(i, 1) - 0.5) * cols * 0.6,
          dy: (hash(i, 2) - 0.5) * rows * 0.8,
          vx: 0,
          vy: 0,
          seed: hash(i, 3),
        }))
      }

      const step = Math.min(dt, 1 / 30)
      const px = pointer.active ? pointer.x / pitch : -999
      const py = pointer.active ? pointer.y / pitch : -999
      const radius = 9

      for (const p of particles.current) {
        const x = p.hx + p.dx
        const y = p.hy + p.dy
        // Spring home, with damping
        let ax = -p.dx * 38 - p.vx * 7.5
        let ay = -p.dy * 38 - p.vy * 7.5
        const ddx = x - px
        const ddy = y - py
        const d = Math.hypot(ddx, ddy)
        if (d < radius && d > 0.001) {
          const push = (1 - d / radius) * 900
          ax += (ddx / d) * push
          ay += (ddy / d) * push
        }
        p.vx += ax * step
        p.vy += ay * step
        p.dx += p.vx * step
        p.dy += p.vy * step

        const energy = Math.min(1, Math.hypot(p.dx, p.dy) / 6)
        // A slow breathing wave keeps the word alive when nobody touches it
        const breathe = Math.sin(t * 1.6 + p.hx * 0.18) * 0.12
        const color = energy > 0.6 ? colors.highlight : energy > 0.12 ? colors.primary : colors.ink
        const alpha = energy > 0.12 ? 1 : 0.82 + 0.18 * p.seed
        dot(p.hx + p.dx, p.hy + p.dy + breathe, color, alpha, 1 - energy * 0.25)
      }
    },
    [text]
  )

  const ref = useDotCanvas(draw, { cell: 6, gap: 2, staticTime: 8, fps: 60 })
  return (
    <canvas
      ref={ref}
      className={cn("block size-full", className)}
      style={{ touchAction: "pan-y" }}
      aria-hidden
    />
  )
}
