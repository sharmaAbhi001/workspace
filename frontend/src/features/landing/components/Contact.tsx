import { Link } from "react-router-dom"

import { paths } from "@/app/router/paths"
import { site } from "@/app/site"
import { LogoMark } from "@/shared/components/brand/Logo"
import { GoogleIcon } from "@/shared/components/icons/BrandIcons"

import { PixelMarquee } from "@/shared/components/matrix/PixelMarquee"

const YEAR = new Date().getFullYear()
const PHRASES = ["Read less", "Reply faster", "Approve everything"]

const links = [
  { to: paths.privacy, label: "Privacy" },
  { to: paths.terms, label: "Terms" },
]

export function Contact() {
  return (
    <section
      id="start"
      className="overflow-hidden bg-ink text-ink-foreground [--border:color-mix(in_oklab,var(--ink-foreground)_10%,transparent)] [--chart-3:var(--primary)] [--foreground:var(--ink-foreground)]"
    >
      <div className="relative h-24 border-b border-ink-foreground/10 sm:h-32">
        <PixelMarquee phrases={PHRASES} className="absolute inset-0" />
      </div>

      <div className="mx-auto max-w-[88rem] px-4 pt-24 pb-10 sm:px-8 sm:pt-32">
        <p className="text-sm text-ink-foreground/65">Get started</p>
        <h2 className="font-display mt-4 max-w-4xl text-[clamp(2.75rem,7vw,6.5rem)]">
          Start with the inbox you already have.
        </h2>
        <div className="mt-10 flex flex-wrap items-center gap-3">
          <Link
            to={paths.auth}
            className="inline-flex h-11 items-center gap-2.5 rounded-md bg-ink-foreground px-5 text-sm font-medium text-ink transition-opacity hover:opacity-85"
          >
            <GoogleIcon className="size-4" />
            Continue with Google
          </Link>
          <Link
            to={paths.auth}
            className="inline-flex h-11 items-center rounded-md border border-ink-foreground/20 px-5 text-sm font-medium transition-colors hover:bg-ink-foreground/10"
          >
            Sign up with email
          </Link>
        </div>
        <p className="mt-5 text-sm text-ink-foreground/65">
          Disconnect any time.
        </p>

        <footer className="mt-32 flex flex-col gap-6 border-t border-ink-foreground/10 pt-6 text-[13px] text-ink-foreground/65 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <LogoMark className="size-5 [&_rect:first-child]:fill-ink-foreground [&_rect:nth-child(2)]:stroke-ink" />
            <span>© {YEAR} Workspace</span>
          </div>
          <nav className="flex gap-6" aria-label="Footer">
            {links.map((l) => (
              <Link key={l.label} to={l.to} className="transition-colors hover:text-ink-foreground">
                {l.label}
              </Link>
            ))}
            {site.contactEmail ? (
              <a href={`mailto:${site.contactEmail}`} className="transition-colors hover:text-ink-foreground">
                Contact
              </a>
            ) : null}
          </nav>
        </footer>
      </div>
    </section>
  )
}
