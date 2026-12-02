import type { LucideIcon } from "lucide-react"
import { Link } from "react-router-dom"

import { cn } from "@/shared/lib/utils"

type StatCardProps = {
  label: string
  value: number
  hint: string
  icon: LucideIcon
  to?: string
  tone?: "default" | "warning" | "accent"
}

const toneClass = {
  default: "border-border/80",
  warning: "border-amber-500/40 bg-amber-500/8",
  accent: "border-primary/35 bg-primary/8",
} as const

export function StatCard({
  label,
  value,
  hint,
  icon: Icon,
  to,
  tone = "default",
}: StatCardProps) {
  const inner = (
    <>
      <div className="flex items-start justify-between gap-3">
        <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
          {label}
        </p>
        <span className="flex size-9 items-center justify-center rounded-lg bg-muted/80 text-muted-foreground">
          <Icon className="size-4" />
        </span>
      </div>
      <p className="mt-4 text-4xl font-semibold tracking-tight tabular-nums">
        {value}
      </p>
      <p className="mt-2 text-sm text-muted-foreground">{hint}</p>
    </>
  )

  const className = cn(
    "rounded-xl border px-5 py-5 transition-all duration-200",
    toneClass[tone],
    to &&
      "hover:-translate-y-0.5 hover:border-primary/40 hover:bg-card"
  )

  if (to) {
    return (
      <Link to={to} className={className}>
        {inner}
      </Link>
    )
  }

  return <div className={className}>{inner}</div>
}
