import { site } from "@/app/site"

import { ContactLine, LegalLayout } from "../LegalLayout"

export function PrivacyPage() {
  return (
    <LegalLayout title="Privacy policy">
      <p>
        This policy explains what {site.name} collects, why, and the choices you
        have. {site.operator ? `${site.name} is operated by ${site.operator}.` : null}
      </p>

      <h2>What we access</h2>
      <ul>
        <li>
          <strong>Your account.</strong> Your name, email address, and password
          (stored as a hash), or your Google profile if you sign in with Google.
        </li>
        <li>
          <strong>Google account you connect.</strong> One consent asks Google
          for mail (<code>gmail.modify</code>), Calendar (
          <code>calendar.events</code>), Docs (<code>documents.readonly</code>
          ), Drive (<code>drive.readonly</code>), and Meet recordings (
          <code>drive.meet.readonly</code>). Mail can be read, drafted, labeled,
          and sent only after you approve. We do not permanently delete mail.
        </li>
        <li>
          <strong>Documents you upload</strong>, such as pricing sheets, FAQs,
          and policies.
        </li>
      </ul>

      <h2>How we use it</h2>
      <p>
        Only to provide the features you use: sorting incoming mail, saving
        notes and reminders, and drafting replies for you to review. We do not
        sell your data, use it for advertising, or use your emails to train
        general AI models.
      </p>

      <h2>AI processing</h2>
      <p>
        To sort mail and write drafts, the relevant email and document content
        is sent to our AI provider, OpenAI, through their API. It is processed
        to return a result to you and is not used by us for any other purpose.
      </p>

      <h2>Google user data</h2>
      <p>
        {site.name}'s use and transfer of information received from Google APIs
        adheres to the{" "}
        <a href="https://developers.google.com/terms/api-services-user-data-policy" target="_blank" rel="noreferrer">
          Google API Services User Data Policy
        </a>
        , including the Limited Use requirements.
      </p>

      <h2>Storage and security</h2>
      <p>
        Google access tokens are encrypted at rest. Data is sent over encrypted
        connections. Access inside our team is limited to what is needed to run
        and support the service.
      </p>

      <h2>Your choices</h2>
      <ul>
        <li>Disconnect a Google account at any time from Integrations. Access stops immediately.</li>
        <li>You can also remove access from your Google Account under Security, Third-party access.</li>
        <li>To delete your account and the data we hold, contact us at <ContactLine />.</li>
      </ul>

      <h2>Changes</h2>
      <p>
        If this policy changes in a way that matters, we will tell you in the
        app before it takes effect.
      </p>

      <h2>Contact</h2>
      <p>
        Questions about privacy: <ContactLine />.
      </p>
    </LegalLayout>
  )
}
