import type { ComponentType, SVGProps } from "react"

import {
  GoogleCalendarIcon,
  GoogleDocsIcon,
  GoogleMeetIcon,
  TeamsIcon,
  WhatsAppIcon,
} from "@/shared/components/icons/BrandIcons"

import { GmailConnectCard } from "../components/GmailConnectCard"

const upcoming: { name: string; icon: ComponentType<SVGProps<SVGSVGElement>> }[] = [
  { name: "Google Docs", icon: GoogleDocsIcon },
  { name: "Google Calendar", icon: GoogleCalendarIcon },
  { name: "Google Meet", icon: GoogleMeetIcon },
  { name: "WhatsApp", icon: WhatsAppIcon },
  { name: "Microsoft Teams", icon: TeamsIcon },
]

export function SettingsPage() {
  return (
    <div className="mx-auto max-w-3xl">
      <section>
        <h1 className="font-display text-4xl font-semibold sm:text-5xl">Integrations</h1>
        <p className="mt-3 max-w-xl text-muted-foreground">
          Choose which accounts Workspace can read. You can disconnect any of
          them at any time.
        </p>
      </section>

      <div className="mt-8">
        <GmailConnectCard />
      </div>

      <section className="mt-10">
        <h2 className="text-lg font-semibold">Coming next</h2>
        <ul className="mt-4 grid gap-2 sm:grid-cols-2">
          {upcoming.map((item) => (
            <li
              key={item.name}
              className="flex items-center gap-3 rounded-xl border border-dashed px-4 py-3 text-sm text-muted-foreground"
            >
              <item.icon className="size-5 opacity-80" />
              <span className="flex-1">{item.name}</span>
              <span className="text-xs">Soon</span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}
