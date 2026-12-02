import { site } from "@/app/site"

import { ContactLine, LegalLayout } from "../LegalLayout"

export function TermsPage() {
  return (
    <LegalLayout title="Terms of service">
      <p>
        These terms cover your use of {site.name}. By creating an account you
        agree to them.{site.operator ? ` ${site.name} is operated by ${site.operator}.` : null}
      </p>

      <h2>The service</h2>
      <p>
        {site.name} reads the email accounts you connect, sorts messages, saves
        notes and reminders, and drafts replies. Drafts are suggestions. You are
        responsible for reviewing anything before you send it.
      </p>

      <h2>Your account</h2>
      <ul>
        <li>Keep your login details secure. You are responsible for activity on your account.</li>
        <li>Only connect email accounts you are allowed to access.</li>
        <li>Don't use {site.name} to send spam or break the law.</li>
      </ul>

      <h2>Your content</h2>
      <p>
        Your emails and documents stay yours. You give us permission to process
        them only to run the service for you, as described in the{" "}
        <a href="/privacy">privacy policy</a>.
      </p>

      <h2>Availability</h2>
      <p>
        {site.name} is in early access. Features may change, and the service may
        occasionally be unavailable. We will give notice before removing
        features you rely on where we can.
      </p>

      <h2>Ending your use</h2>
      <p>
        You can stop using {site.name} and disconnect your accounts at any time.
        We may suspend accounts that break these terms.
      </p>

      <h2>Liability</h2>
      <p>
        The service is provided as is. To the extent the law allows, we are not
        liable for indirect losses arising from your use of it, including
        messages you choose to send.
      </p>

      <h2>Contact</h2>
      <p>
        Questions about these terms: <ContactLine />.
      </p>
    </LegalLayout>
  )
}
