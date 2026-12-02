import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react"

import { SoundEngine } from "./engine"

const STORAGE_KEY = "workspace-sound"

type SoundContextValue = {
  enabled: boolean
  toggle: () => void
  chime: (kind: "approve" | "select" | "reject") => void
}

const SoundContext = createContext<SoundContextValue>({
  enabled: false,
  toggle: () => {},
  chime: () => {},
})

function readPreference() {
  try {
    return localStorage.getItem(STORAGE_KEY) === "on"
  } catch {
    return false
  }
}

/**
 * Optional background sound. Off by default. If the visitor turned it on
 * before, it starts again on their first click or key press, since browsers
 * block audio until the page has been interacted with.
 */
export function SoundProvider({ children }: { children: ReactNode }) {
  const engine = useRef<SoundEngine | null>(null)
  const [enabled, setEnabled] = useState(false)
  const wanted = useRef(readPreference())

  const getEngine = () => (engine.current ??= new SoundEngine())

  useEffect(() => {
    const resumeOnGesture = () => {
      if (wanted.current && !enabled) {
        void getEngine().startPad().then(() => setEnabled(true))
      }
    }
    window.addEventListener("pointerdown", resumeOnGesture, { once: true })
    window.addEventListener("keydown", resumeOnGesture, { once: true })
    return () => {
      window.removeEventListener("pointerdown", resumeOnGesture)
      window.removeEventListener("keydown", resumeOnGesture)
    }
  }, [enabled])

  useEffect(() => {
    const onVisibility = () => {
      if (document.hidden) engine.current?.pause()
      else engine.current?.resume()
    }
    document.addEventListener("visibilitychange", onVisibility)
    return () => {
      document.removeEventListener("visibilitychange", onVisibility)
      engine.current?.dispose()
      engine.current = null
    }
  }, [])

  const toggle = useCallback(() => {
    setEnabled((on) => {
      const next = !on
      wanted.current = next
      try {
        localStorage.setItem(STORAGE_KEY, next ? "on" : "off")
      } catch {
        /* preference just won't persist */
      }
      if (next) void getEngine().startPad()
      else engine.current?.stopPad()
      return next
    })
  }, [])

  const chime = useCallback((kind: "approve" | "select" | "reject") => {
    engine.current?.chime(kind)
  }, [])

  const value = useMemo(() => ({ enabled, toggle, chime }), [enabled, toggle, chime])
  return <SoundContext.Provider value={value}>{children}</SoundContext.Provider>
}

export function useSound() {
  return useContext(SoundContext)
}
