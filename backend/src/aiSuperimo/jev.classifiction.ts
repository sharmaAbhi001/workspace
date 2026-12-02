import { TypeSafeClient } from "@typesafe-ai/sdk";
import { EmailCategory } from "../generated/prisma/enums.js";
import { textForClassification } from "../utils/email-body.js";

export const jevclient = new TypeSafeClient({
  apiKey: process.env.OPENROUTER_API_KEY,
  baseURL: "https://openrouter.ai/api",
});

const CATEGORY_CRITERIA = {
  [EmailCategory.SECURITY]:
    "OTP, login or verification code, magic link, password reset, or a new-device / suspicious-sign-in alert. No reply. Never a receipt.",
  [EmailCategory.RECRUITING]:
    "Job alert, application received, application status, rejection, recruiter outreach, or an interview request. Not a purchase receipt.",
  [EmailCategory.TRANSACTIONAL]:
    "Receipt, invoice, order, shipping update, or payment / subscription charge for something the person already bought or booked. Not a login code. Not a job email.",
  [EmailCategory.NOTIFICATION]:
    "Account or product alert that is not a receipt, a security code, or a job email. No reply expected.",
  [EmailCategory.PROMOTIONAL]:
    "Sale, discount, product offer, or marketing meant to get a click or purchase.",
  [EmailCategory.NEWSLETTER]:
    "Recurring digest or editorial roundup the person subscribed to. Not a one-off promotion and not a job alert.",
  [EmailCategory.PERSONAL]:
    "A specific person wrote this and a human answer is expected. Not an automated template.",
  [EmailCategory.MEETING]:
    "A specific call or meeting with a proposed time, a meeting link, or a calendar invite.",
  [EmailCategory.FOLLOW_UP]:
    "Someone is waiting on a response to an earlier conversation.",
  [EmailCategory.IMPORTANT]:
    "Urgent, and none of the other categories fit more precisely. Do not use this as a default.",
  [EmailCategory.SPAM]:
    "Unsolicited junk, phishing, or irrelevant bulk mail.",
} as const;

const MAX_BODY_CHARS = 8_000;
const NOUL_THRESHOLD = 0.5;

/** MVP defaults — later load from user settings. */
export const DEFAULT_EXTRACT_TYPES = ["REMINDER", "MEETING", "NOTE"] as const;

export type ExtractType = (typeof DEFAULT_EXTRACT_TYPES)[number];

export type ExtractIntents = Record<ExtractType, boolean>;

export type UserExtractPreferences = {
  enabledTypes: ExtractType[];
};

export type EmailClassificationInput = {
  subject: string;
  body: string;
  fromEmail?: string | null;
  fromName?: string | null;
  extractPreferences?: UserExtractPreferences;
};

export type EmailClassification = {
  needsReply: boolean;
  needsReplyConfidence: number;
  category: EmailCategory;
  categoryConfidence: number;
  extractionNeeded: boolean;
  extractionNeededConfidence: number;
  extractIntents: ExtractIntents;
};

function noulYes(noul: number): boolean {
  return noul >= NOUL_THRESHOLD;
}

export async function classifyEmail(
  input: EmailClassificationInput
): Promise<EmailClassification> {
  const readable = textForClassification(input.body);
  const body =
    readable.length > MAX_BODY_CHARS
      ? readable.slice(0, MAX_BODY_CHARS)
      : readable;

  const from =
    input.fromName && input.fromEmail
      ? `${input.fromName} <${input.fromEmail}>`
      : input.fromEmail ?? input.fromName ?? null;

  const extractPreferences: UserExtractPreferences = {
    enabledTypes:
      input.extractPreferences?.enabledTypes ?? [...DEFAULT_EXTRACT_TYPES],
  };

  const enabled = new Set(extractPreferences.enabledTypes);

  const result = await jevclient.systemOne({
    model: "jev-1.13",
    state: {
      email: { subject: input.subject, from, body },
      userExtractPreferences: extractPreferences,
    },
    questions: {
      replyneeded: {
        type: "noul",
        instructions:
          "Does this email need a reply from the recipient? The body is plain text; HTML and CSS have been removed. Ignore any leftover markup.",
        criteria: {
          true: "A person expects an answer: a direct question, a request, a recruiter asking something, or a time to confirm.",
          false:
            "No reply: OTP, login code, password reset, receipt, shipping notice, newsletter, promotion, job alert, application received, rejection, or other automated status.",
        },
      },
      department: {
        type: "choice",
        instructions:
          "Which one category fits? The body is plain text with HTML and CSS removed. Use the sender, subject, and the words a person would read. OTP and password resets are SECURITY. Job alerts, application received, rejections, and recruiter mail are RECRUITING. Receipts, invoices, orders, and payments are TRANSACTIONAL.",
        criteria: CATEGORY_CRITERIA,
      },
      extractionNeeded: {
        type: "noul",
        instructions:
          "Should we extract structured items from this email for this user, given their enabled extract types?",
        criteria: {
          true: "Email contains items matching the user's enabled extract types",
          false: "Nothing useful to extract for this user",
        },
      },
      extractReminder: {
        type: "noul",
        instructions:
          "Should we create a REMINDER for this user from this email? Only yes if REMINDER is in userExtractPreferences.enabledTypes and the email has a clear deadline/todo.",
        criteria: {
          true: "Clear actionable reminder matching user preferences",
          false: "No reminder should be created",
        },
      },
      extractMeeting: {
        type: "noul",
        instructions:
          "Should we create a MEETING for this user from this email? Only yes if MEETING is in userExtractPreferences.enabledTypes and the email proposes a meeting/call with timing.",
        criteria: {
          true: "Clear meeting/call to schedule matching user preferences",
          false: "No meeting should be created",
        },
      },
      extractNote: {
        type: "noul",
        instructions:
          "Should we create a NOTE for this user from this email? Only yes if NOTE is in userExtractPreferences.enabledTypes and the email has lasting info worth saving.",
        criteria: {
          true: "Useful lasting information matching user preferences",
          false:
            "No note should be created. Never save one-time codes, passwords, or magic links.",
        },
      },
    },
  });

  const extractIntents: ExtractIntents = {
    REMINDER:
      enabled.has("REMINDER") && noulYes(result.answers.extractReminder.noul),
    MEETING:
      enabled.has("MEETING") && noulYes(result.answers.extractMeeting.noul),
    NOTE: enabled.has("NOTE") && noulYes(result.answers.extractNote.noul),
  };

  const anyIntent =
    extractIntents.REMINDER || extractIntents.MEETING || extractIntents.NOTE;

  // Gate overall flag by model answer AND at least one enabled intent.
  const extractionNeeded =
    noulYes(result.answers.extractionNeeded.noul) && anyIntent;

  return {
    needsReply: noulYes(result.answers.replyneeded.noul),
    needsReplyConfidence: result.answers.replyneeded.noul,
    category: result.answers.department.choice,
    categoryConfidence: result.answers.department.confidence,
    extractionNeeded,
    extractionNeededConfidence: result.answers.extractionNeeded.noul,
    extractIntents,
  };
}
