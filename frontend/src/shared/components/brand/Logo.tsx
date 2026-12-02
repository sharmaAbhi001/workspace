import { cn } from "@/shared/lib/utils"

/** Envelope whose flap folds into a check mark: mail, approved by you. */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden
      className={cn("size-7", className)}
    >
      <rect width="32" height="32" rx="8" className="fill-ink dark:fill-primary" />
      <rect
        x="7"
        y="10"
        width="18"
        height="13"
        rx="2"
        className="stroke-ink-foreground dark:stroke-primary-foreground"
        strokeWidth="1.8"
      />
      <path
        d="M10.5 14.2 14.6 18l7-7.4"
        className="stroke-highlight dark:stroke-primary-foreground"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function Logo({ className }: { className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-2", className)}>
      <LogoMark />
      <span className="font-display text-[1.15rem] font-semibold">Workspace</span>
    </span>
  )
}
