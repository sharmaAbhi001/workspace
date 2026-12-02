import { Menu } from "lucide-react"
import { useEffect, useState } from "react"
import { Link } from "react-router-dom"

import { paths } from "@/app/router/paths"
import { Logo } from "@/shared/components/brand/Logo"
import { ThemeToggle } from "@/shared/components/ThemeToggle"
import { SoundToggle } from "@/shared/sound/SoundToggle"
import { buttonVariants } from "@/shared/components/ui/button"
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/shared/components/ui/sheet"
import { cn } from "@/shared/lib/utils"

const navLinks = [
  { href: "#product", label: "Product" },
  { href: "#how", label: "How it works" },
  { href: "#why", label: "Why it matters" },
  { href: "#faq", label: "FAQ" },
]

export function Navbar() {
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    onScroll()
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [])

  return (
    <header
      className={cn(
        "sticky top-0 z-50 transition-[background-color,border-color] duration-300",
        scrolled ? "border-b bg-background/80 backdrop-blur-md" : "border-b border-transparent"
      )}
    >
      <div className="mx-auto flex h-14 max-w-[88rem] items-center gap-6 px-4 sm:px-8">
        <Link to={paths.home} className="rounded-md text-foreground">
          <Logo />
        </Link>

        <nav className="ml-6 hidden items-center gap-5 lg:flex" aria-label="Primary">
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="text-[13px] text-muted-foreground transition-colors hover:text-foreground"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="ml-auto hidden items-center gap-4 md:flex">
          <SoundToggle />
          <ThemeToggle />
          <Link
            to={paths.auth}
            className="text-[13px] text-foreground transition-opacity hover:opacity-70"
          >
            Log in
          </Link>
          <Link
            to={paths.auth}
            className="inline-flex h-8 items-center rounded-md bg-primary px-3 text-[13px] font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Get started
          </Link>
        </div>

        <div className="ml-auto flex items-center gap-1 md:hidden">
          <SoundToggle />
          <ThemeToggle />
          <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
            <SheetTrigger
              className={cn(buttonVariants({ variant: "ghost", size: "icon" }))}
              aria-label="Open menu"
            >
              <Menu className="size-4" />
            </SheetTrigger>
            <SheetContent side="right" className="flex w-full flex-col gap-0 p-0 sm:max-w-sm">
              <SheetHeader className="h-14 justify-center border-b px-4">
                <SheetTitle>
                  <Logo />
                </SheetTitle>
              </SheetHeader>
              <nav className="flex flex-col px-4 pt-4" aria-label="Mobile">
                {navLinks.map((link) => (
                  <a
                    key={link.href}
                    href={link.href}
                    onClick={() => setMenuOpen(false)}
                    className="font-display border-b py-4 text-[2rem]"
                  >
                    {link.label}
                  </a>
                ))}
              </nav>
              <div className="mt-auto grid gap-2 border-t p-4">
                <Link
                  to={paths.auth}
                  className="inline-flex h-11 items-center justify-center rounded-md bg-primary text-sm font-medium text-primary-foreground"
                >
                  Get started
                </Link>
                <Link
                  to={paths.auth}
                  className="inline-flex h-11 items-center justify-center rounded-md border border-foreground/15 text-sm font-medium"
                >
                  Log in
                </Link>
                <p className="mt-2 flex items-center justify-center gap-1.5 text-xs text-muted-foreground">
                  <span className="size-1.5 rounded-full bg-success" /> Gmail live
                </p>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  )
}
