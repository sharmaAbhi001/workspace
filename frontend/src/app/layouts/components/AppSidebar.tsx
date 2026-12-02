import {
  Bot,
  FileText,
  Inbox,
  LayoutDashboard,
  LogOut,
  Plug,
  type LucideIcon,
} from "lucide-react"
import { NavLink } from "react-router-dom"

import { paths } from "@/app/router/paths"
import { useAuth } from "@/features/auth/hooks/use-auth"
import { useLogout } from "@/features/auth/hooks/use-logout"
import { Logo } from "@/shared/components/brand/Logo"
import { cn } from "@/shared/lib/utils"

type NavItem = {
  label: string
  to: string
  icon: LucideIcon
  end?: boolean
  soon?: boolean
}

const primaryNav: NavItem[] = [
  { label: "Dashboard", to: paths.dashboard, icon: LayoutDashboard, end: true },
  { label: "Inbox", to: paths.inbox, icon: Inbox, soon: true },
  { label: "Documents", to: paths.documents, icon: FileText, soon: true },
  { label: "Assistant", to: paths.agent, icon: Bot, soon: true },
]

const secondaryNav: NavItem[] = [
  { label: "Integrations", to: paths.settings, icon: Plug },
]

type AppSidebarProps = {
  onNavigate?: () => void
  className?: string
}

function initials(name?: string) {
  if (!name) return "?"
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("")
}

export function AppSidebar({ onNavigate, className }: AppSidebarProps) {
  const { user } = useAuth()
  const logout = useLogout()

  return (
    <aside
      className={cn(
        "flex h-full w-64 flex-col border-r border-sidebar-border bg-sidebar text-sidebar-foreground",
        className
      )}
    >
      <div className="flex h-16 items-center px-5">
        <NavLink to={paths.dashboard} onClick={onNavigate} className="rounded-md">
          <Logo />
        </NavLink>
      </div>

      <nav className="flex flex-1 flex-col gap-6 px-3 pt-2" aria-label="App">
        <NavList items={primaryNav} onNavigate={onNavigate} />
        <div className="h-px bg-sidebar-border" />
        <NavList items={secondaryNav} onNavigate={onNavigate} />
      </nav>

      <div className="m-3 flex items-center gap-3 rounded-xl border border-sidebar-border bg-sidebar-accent p-2.5">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-ink text-xs font-semibold text-ink-foreground dark:bg-primary dark:text-primary-foreground">
          {initials(user?.name)}
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium">{user?.name}</p>
          <p className="truncate text-xs text-muted-foreground">{user?.email}</p>
        </div>
        <button
          type="button"
          className="flex size-8 shrink-0 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:opacity-50"
          disabled={logout.isPending}
          onClick={() => logout.mutate()}
          aria-label={logout.isPending ? "Signing out" : "Sign out"}
          title="Sign out"
        >
          <LogOut className="size-4" />
        </button>
      </div>
    </aside>
  )
}

function NavList({ items, onNavigate }: { items: NavItem[]; onNavigate?: () => void }) {
  return (
    <ul className="space-y-0.5">
      {items.map((item) => (
        <li key={item.label}>
          {item.soon ? (
            <div
              className="flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm text-muted-foreground"
              aria-disabled
            >
              <item.icon className="size-4 shrink-0" />
              <span className="flex-1">{item.label}</span>
              <span className="rounded-full border border-sidebar-border px-1.5 text-[10px] font-medium">
                Soon
              </span>
            </div>
          ) : (
            <NavLink
              to={item.to}
              end={item.end}
              onClick={onNavigate}
              className={({ isActive }) =>
                cn(
                  "flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm transition-colors",
                  isActive
                    ? "bg-sidebar-accent font-medium text-sidebar-accent-foreground shadow-[0_1px_2px_0_color-mix(in_oklab,var(--ink)_10%,transparent)] ring-1 ring-sidebar-border"
                    : "text-sidebar-foreground/75 hover:bg-sidebar-accent/60 hover:text-sidebar-foreground"
                )
              }
            >
              <item.icon className="size-4 shrink-0" />
              {item.label}
            </NavLink>
          )}
        </li>
      ))}
    </ul>
  )
}
