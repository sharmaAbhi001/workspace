import { cn } from "@/shared/lib/utils"

import { useSound } from "./SoundProvider"

/** Four bars that dance while sound is on and lie flat when it's off. */
export function SoundToggle({ className }: { className?: string }) {
  const { enabled, toggle } = useSound()
  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={enabled}
      aria-label={enabled ? "Turn sound off" : "Turn sound on"}
      title={enabled ? "Sound on" : "Sound off"}
      className={cn(
        "inline-flex size-8 items-center justify-center rounded-md text-[13px] text-muted-foreground transition-colors hover:text-foreground",
        className
      )}
    >
      <span className="flex h-3.5 items-end gap-[2px]" aria-hidden>
        {[5, 10, 7, 12].map((height, i) => (
          <span
            key={i}
            className={cn("w-[2px] rounded-full bg-current", enabled ? "sound-bar" : "opacity-45")}
            style={enabled ? { animationDelay: `${i * 0.13}s` } : { height }}
          />
        ))}
      </span>
    </button>
  )
}
