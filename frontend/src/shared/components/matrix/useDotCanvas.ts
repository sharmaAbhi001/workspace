import { useEffect, useRef } from "react"

export type DotPalette = {
  ink: string
  primary: string
  primarySoft: string
  highlight: string
  faint: string
  success: string
}

export type DotFrame = {
  ctx: CanvasRenderingContext2D
  /** seconds since start */
  t: number
  /** seconds since last frame */
  dt: number
  width: number
  height: number
  cols: number
  rows: number
  cell: number
  pitch: number
  colors: DotPalette
  pointer: { x: number; y: number; active: boolean }
  /** draw one square cell at grid coordinate */
  dot: (col: number, row: number, color: string, alpha?: number, scale?: number) => void
}

type Options = {
  cell?: number
  gap?: number
  /** render one still frame at this time when motion is reduced */
  staticTime?: number
  /** frame-rate cap; pixel art reads smoothly at 30 */
  fps?: number
  /** draw a cached grid of faint dots under every frame */
  backdrop?: boolean
  /**
   * Keep rendering under reduced motion. For scenes driven by the visitor
   * (scroll position), which only move when they do.
   */
  userDriven?: boolean
}

function readPalette(el: Element): DotPalette {
  const cs = getComputedStyle(el)
  const v = (name: string, fallback: string) =>
    cs.getPropertyValue(name).trim() || fallback
  return {
    ink: v("--foreground", "#141b34"),
    primary: v("--primary", "#2c46e0"),
    primarySoft: v("--chart-3", "#a9b4f6"),
    highlight: v("--highlight", "#f2d64b"),
    faint: v("--border", "#e1e4eb"),
    success: v("--success", "#1f8a5b"),
  }
}

/**
 * Drives a canvas as a grid of square "dots". The draw callback runs every
 * frame while the canvas is on screen; it pauses offscreen and renders a single
 * frame when the viewer prefers reduced motion.
 */
export function useDotCanvas(
  draw: (frame: DotFrame) => void,
  { cell = 8, gap = 2, staticTime = 6, fps = 30, backdrop = true, userDriven = false }: Options = {}
) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const drawRef = useRef(draw)

  useEffect(() => {
    drawRef.current = draw
  }, [draw])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext("2d")
    if (!ctx) return

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)")
    const reduce = {
      get matches() {
        return motionQuery.matches && !userDriven
      },
      addEventListener: (type: "change", fn: () => void) => motionQuery.addEventListener(type, fn),
      removeEventListener: (type: "change", fn: () => void) => motionQuery.removeEventListener(type, fn),
    }
    const pitch = cell + gap
    let width = 0
    let height = 0
    let colors = readPalette(canvas)
    let raf = 0
    let visible = false
    let start = performance.now()
    let last = start
    const pointer = { x: -9999, y: -9999, active: false }
    const bg = document.createElement("canvas")
    const frameGap = 1000 / fps
    let lastPaint = 0

    const paintBackdrop = () => {
      if (!backdrop) return
      bg.width = canvas.width
      bg.height = canvas.height
      const b = bg.getContext("2d")
      if (!b) return
      const dpr = canvas.width / Math.max(1, width)
      b.setTransform(dpr, 0, 0, dpr, 0, 0)
      b.fillStyle = colors.faint
      b.globalAlpha = 0.6
      const size = cell * 0.4
      const off = (cell - size) / 2
      for (let x = 0; x * pitch < width; x++)
        for (let y = 0; y * pitch < height; y++)
          b.fillRect(x * pitch + off, y * pitch + off, size, size)
    }

    const dot: DotFrame["dot"] = (col, row, color, alpha = 1, scale = 1) => {
      if (alpha <= 0.01) return
      const size = cell * scale
      const off = (cell - size) / 2
      ctx.globalAlpha = Math.min(1, alpha)
      ctx.fillStyle = color
      ctx.fillRect(col * pitch + off, row * pitch + off, size, size)
    }

    const resize = () => {
      const rect = canvas.getBoundingClientRect()
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      width = rect.width
      height = rect.height
      canvas.width = Math.round(width * dpr)
      canvas.height = Math.round(height * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      colors = readPalette(canvas)
      paintBackdrop()
    }

    const render = (now: number, tOverride?: number) => {
      const t = tOverride ?? (now - start) / 1000
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      ctx.clearRect(0, 0, width, height)
      if (backdrop && bg.width) {
        ctx.globalAlpha = 1
        ctx.drawImage(bg, 0, 0, width, height)
      }
      drawRef.current({
        ctx,
        t,
        dt,
        width,
        height,
        cols: Math.floor((width + gap) / pitch),
        rows: Math.floor((height + gap) / pitch),
        cell,
        pitch,
        colors,
        pointer,
        dot,
      })
      ctx.globalAlpha = 1
    }

    const loop = (now: number) => {
      if (now - lastPaint >= frameGap - 1) {
        lastPaint = now
        render(now)
      }
      raf = requestAnimationFrame(loop)
    }

    const play = () => {
      cancelAnimationFrame(raf)
      if (reduce.matches) {
        render(performance.now(), staticTime)
        return
      }
      if (!visible) return
      last = performance.now()
      raf = requestAnimationFrame(loop)
    }

    resize()
    const ro = new ResizeObserver(() => {
      resize()
      if (reduce.matches || !visible) render(performance.now(), staticTime)
    })
    ro.observe(canvas)

    const io = new IntersectionObserver(([entry]) => {
      visible = Boolean(entry?.isIntersecting)
      if (visible) play()
      else cancelAnimationFrame(raf)
    })
    io.observe(canvas)

    // Re-read colors when the theme class flips
    const mo = new MutationObserver(() => {
      colors = readPalette(canvas)
      paintBackdrop()
      if (reduce.matches) render(performance.now(), staticTime)
    })
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] })

    const onMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect()
      pointer.x = e.clientX - rect.left
      pointer.y = e.clientY - rect.top
      pointer.active = true
    }
    const onLeave = () => {
      pointer.active = false
    }
    canvas.addEventListener("pointermove", onMove)
    canvas.addEventListener("pointerleave", onLeave)
    reduce.addEventListener("change", play)
    start = performance.now()
    render(start, reduce.matches ? staticTime : 0)

    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
      io.disconnect()
      mo.disconnect()
      canvas.removeEventListener("pointermove", onMove)
      canvas.removeEventListener("pointerleave", onLeave)
      reduce.removeEventListener("change", play)
    }
  }, [cell, gap, staticTime, fps, backdrop, userDriven])

  return canvasRef
}

/** Deterministic pseudo-random in [0,1) from integers */
export function hash(a: number, b = 0, c = 0) {
  let h = (a * 374761393 + b * 668265263 + c * 2147483647) | 0
  h = (h ^ (h >>> 13)) * 1274126177
  h = h ^ (h >>> 16)
  return ((h >>> 0) % 100000) / 100000
}
