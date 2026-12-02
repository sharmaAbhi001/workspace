import { Link } from "react-router-dom"

import { paths } from "@/app/router/paths"

const rows = [
  { task: "Reading", without: "Open every thread to find what matters", with: "Sorted before you open it" },
  { task: "Writing", without: "Start each reply from a blank box", with: "A draft is waiting" },
  { task: "Accuracy", without: "Look up prices and policies each time", with: "Drafts quote your documents" },
  { task: "Remembering", without: "Follow-ups live in your head", with: "Promises become reminders" },
  { task: "Sending", without: "Autoreply tools send on their own", with: "Only what you approve goes out" },
]

const promises = [
  { title: "Read-only access", text: "Workspace can read your Gmail. It can't delete or change anything." },
  { title: "Yours to disconnect", text: "Remove an account and access stops right away." },
  { title: "Encrypted tokens", text: "Gmail access tokens are encrypted at rest." },
  { title: "Never sold, never ads", text: "Your mail is used only to run Workspace for you." },
]

export function WhyItMatters() {
  return (
    <section id="why" className="scroll-mt-16 bg-ink text-ink-foreground">
      <div className="mx-auto max-w-[88rem] px-4 pt-28 sm:px-8 sm:pt-40">
        <p className="text-sm text-ink-foreground/65">Why it matters</p>
        <h2 className="font-display mt-6 text-[clamp(3.25rem,10vw,10rem)] leading-[0.9]">
          Nothing leaves your inbox until you say yes.
        </h2>
        <p className="mt-10 max-w-xl text-lg leading-relaxed text-ink-foreground/70">
          Most AI email tools answer for you. Workspace does the reading and
          the writing, and leaves the decision where it belongs.
        </p>
      </div>

      <div className="mx-auto mt-24 grid max-w-[88rem] gap-14 px-4 sm:px-8 lg:grid-cols-12 lg:gap-10">
        <div className="lg:col-span-4">
          <div className="border-l border-ink-foreground/20 pl-6">
            <p className="text-sm text-ink-foreground/65">Emails sent without your approval</p>
            <p className="font-display mt-2 text-[clamp(6rem,14vw,11rem)] leading-none text-highlight">0</p>
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-ink-foreground/65">
              Not a setting. Sending always takes your click.
            </p>
          </div>
        </div>

        <div className="lg:col-span-8">
          <div className="grid grid-cols-[6.5rem_1fr_1fr] gap-x-4 border-b border-ink-foreground/15 pb-3 text-xs text-ink-foreground/65 sm:grid-cols-[9rem_1fr_1fr]">
            <span />
            <span>Without Workspace</span>
            <span className="text-ink-foreground">With Workspace</span>
          </div>
          <ul>
            {rows.map((row) => (
              <li
                key={row.task}
                className="grid grid-cols-[6.5rem_1fr_1fr] gap-x-4 border-b border-ink-foreground/15 py-5 text-sm sm:grid-cols-[9rem_1fr_1fr]"
              >
                <span className="text-ink-foreground/65">{row.task}</span>
                <span className="text-ink-foreground/65">{row.without}</span>
                <span className="flex gap-2.5 text-ink-foreground">
                  <span className="mt-[7px] size-1.5 shrink-0 bg-highlight" aria-hidden />
                  {row.with}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div id="security" className="mx-auto mt-28 max-w-[88rem] scroll-mt-16 px-4 pb-28 sm:px-8 sm:pb-36">
        <div className="flex flex-wrap items-baseline justify-between gap-4 border-t border-ink-foreground/15 pt-8">
          <h3 className="text-2xl font-medium tracking-tight">Your inbox stays yours.</h3>
          <Link
            to={paths.privacy}
            className="text-sm text-ink-foreground/80 underline decoration-ink-foreground/30 underline-offset-4 hover:decoration-ink-foreground"
          >
            Read the privacy policy
          </Link>
        </div>
        <dl className="mt-10 grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          {promises.map((p) => (
            <div key={p.title}>
              <dt className="font-medium">{p.title}</dt>
              <dd className="mt-1.5 text-sm leading-relaxed text-ink-foreground/65">{p.text}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  )
}
