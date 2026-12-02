import { AnimatePresence, motion } from "framer-motion"
import { useEffect, useRef, useState, useSyncExternalStore } from "react"

function subscribe(notify: () => void) {
  window.addEventListener("online", notify)
  window.addEventListener("offline", notify)
  return () => {
    window.removeEventListener("online", notify)
    window.removeEventListener("offline", notify)
  }
}

export function useOnline() {
  return useSyncExternalStore(subscribe, () => navigator.onLine, () => true)
}

/** Appears when the connection drops mid-session, and briefly when it returns. */
export function OfflineBanner() {
  const online = useOnline()
  const [showBack, setShowBack] = useState(false)
  const wasOffline = useRef(false)

  useEffect(() => {
    if (!online) {
      wasOffline.current = true
      return
    }
    if (!wasOffline.current) return
    wasOffline.current = false
    setShowBack(true)
    const id = window.setTimeout(() => setShowBack(false), 2500)
    return () => window.clearTimeout(id)
  }, [online])

  const visible = !online || showBack

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-4 z-[90] flex justify-center px-4" role="status" aria-live="polite">
      <AnimatePresence>
        {visible ? (
          <motion.div
            key={online ? "on" : "off"}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            className="pointer-events-auto flex items-center gap-3 rounded-lg bg-ink px-4 py-2.5 text-sm text-ink-foreground shadow-lg"
          >
            <span className={online ? "size-2 rounded-full bg-success" : "size-2 animate-pulse rounded-full bg-highlight"} />
            {online ? "Back online." : "You're offline. Changes will wait until you reconnect."}
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  )
}
