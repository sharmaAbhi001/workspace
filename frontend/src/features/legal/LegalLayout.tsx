import type { ReactNode } from "react"
import { Link } from "react-router-dom"

import { paths } from "@/app/router/paths"
import { site } from "@/app/site"
import { Logo } from "@/shared/components/brand/Logo"
import { ThemeToggle } from "@/shared/components/ThemeToggle"

export function LegalLayout({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="min-h-svh bg-background">
      <header className="border-b">
        <div className="mx-auto flex h-14 max-w-[88rem] items-center justify-between px-4 sm:px-8">
          <Link to={paths.home} className="rounded-md">
            <Logo />
          </Link>
          <ThemeToggle />
        </div>
      </header>
      <main className="mx-auto max-w-[88rem] px-4 py-16 sm:px-8 sm:py-24">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <h1 className="font-display text-[clamp(2.5rem,5vw,4rem)]">{title}</h1>
            <p className="mt-4 text-sm text-muted-foreground">Last updated {site.legalUpdated}</p>
          </div>
          <article className="legal max-w-[68ch] lg:col-span-7 lg:col-start-6">{children}</article>
        </div>
      </main>
      <footer className="border-t">
        <div className="mx-auto flex max-w-[88rem] flex-wrap gap-6 px-4 py-6 text-[13px] text-muted-foreground sm:px-8">
          <Link to={paths.home} className="hover:text-foreground">Home</Link>
          <Link to={paths.privacy} className="hover:text-foreground">Privacy</Link>
          <Link to={paths.terms} className="hover:text-foreground">Terms</Link>
        </div>
      </footer>
    </div>
  )
}

export function ContactLine() {
  return site.contactEmail ? (
    <a href={`mailto:${site.contactEmail}`}>{site.contactEmail}</a>
  ) : (
    <>the contact details on our website</>
  )
}
