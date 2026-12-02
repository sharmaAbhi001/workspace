import { Link } from "react-router-dom"

import { paths } from "@/app/router/paths"
import { Logo } from "@/shared/components/brand/Logo"
import { ScatterText } from "@/shared/components/matrix/ScatterText"
import { ThemeToggle } from "@/shared/components/ThemeToggle"

export function NotFoundPage() {
  return (
    <div className="flex min-h-svh flex-col bg-background">
      <header className="flex items-center justify-between px-4 py-5 sm:px-8">
        <Link to={paths.home} className="rounded-md">
          <Logo />
        </Link>
        <ThemeToggle />
      </header>

      <div className="relative h-[42svh] min-h-[240px] border-y">
        <ScatterText text="404" className="absolute inset-0" />
        <p className="caption-mono pointer-events-none absolute right-4 bottom-3 sm:right-8">
          <span className="hidden sm:inline">Move your cursor through it</span>
          <span className="sm:hidden">Drag across it</span>
        </p>
      </div>

      <main className="mx-auto grid w-full max-w-[88rem] flex-1 gap-8 px-4 py-12 sm:px-8 lg:grid-cols-12 lg:py-16">
        <h1 className="font-display text-[clamp(2.5rem,6vw,5rem)] lg:col-span-7">
          This page isn't in any inbox.
        </h1>
        <div className="lg:col-span-4 lg:col-start-9 lg:self-end">
          <p className="text-[15px] leading-relaxed text-muted-foreground">
            The link may be old or mistyped. Head back to the home page, or
            open your dashboard if you're signed in.
          </p>
          <div className="mt-6 flex flex-wrap gap-2">
            <Link to={paths.home} className="inline-flex h-10 items-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground hover:bg-primary/90">
              Go to the home page
            </Link>
            <Link to={paths.dashboard} className="inline-flex h-10 items-center rounded-md border border-foreground/15 px-4 text-sm font-medium hover:bg-foreground/5">
              Open dashboard
            </Link>
          </div>
        </div>
      </main>
    </div>
  )
}
