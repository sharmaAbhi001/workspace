export const EMAIL_CATEGORIES = [
  "PROMOTIONAL",
  "TRANSACTIONAL",
  "NOTIFICATION",
  "NEWSLETTER",
  "PERSONAL",
  "IMPORTANT",
  "SPAM",
  "MEETING",
  "FOLLOW_UP",
  "SECURITY",
  "RECRUITING",
] as const

export type EmailCategory = (typeof EMAIL_CATEGORIES)[number]

export const PROCESSING_STATUSES = [
  "PENDING",
  "PROCESSING",
  "AWAITING_REVIEW",
  "DONE",
  "FAILED",
] as const

export type ProcessingStatus = (typeof PROCESSING_STATUSES)[number]

export type EmailFolder = "all" | ProcessingStatus

export type EmailListItem = {
  id: string
  subject: string
  snippet: string
  fromName: string | null
  fromEmail: string | null
  category: EmailCategory | null
  processingStatus: ProcessingStatus
  needsReply: boolean | null
  isRead: boolean
  isReplied: boolean
  receivedAt: string
  hasPendingDraft: boolean
  extractionCounts: {
    notes: number
    reminders: number
    meetings: number
  }
}

export type EmailListCounts = {
  all: number
  PENDING: number
  PROCESSING: number
  AWAITING_REVIEW: number
  DONE: number
  FAILED: number
  categories: Partial<Record<EmailCategory, number>>
}

export type EmailListResult = {
  items: EmailListItem[]
  page: number
  pageSize: number
  total: number
  counts: EmailListCounts
}

export type EmailListParams = {
  page?: number
  pageSize?: number
  category?: EmailCategory
  processingStatus?: ProcessingStatus
  needsReply?: boolean
  q?: string
}

export type MailDraft = {
  id: string
  emailId: string
  round: number
  subject: string
  body: string
  decision: "APPROVED" | "REJECTED" | "PENDING" | "EDIT_SUGGESTION" | "SKIPPED"
  status: "PENDING" | "IN_PROGRESS" | "SEND" | "FAILED"
  aiModel: string
  instructions: string | null
  createdAt: string
  updatedAt: string
}

export type MailNote = {
  id: string
  title: string
  content: string
  createdAt: string
}

export type MailReminder = {
  id: string
  title: string
  description: string | null
  date: string
  isDone: boolean
  createdByAI: boolean
}

export type MailMeeting = {
  id: string
  title: string
  description: string | null
  attendeeEmail: string
  attendeeName: string | null
  timezone: string
  meetingLink: string
  startTime: string
  endTime: string
  status: string
  createdByAI: boolean
}

export type MailAttachment = {
  id: string
  filename: string
  sizeBytes: number
  mimeType: string
  scanStatus: string
}

export type EmailDetail = {
  id: string
  subject: string
  body: string
  fromEmail: string | null
  fromName: string | null
  toEmail: string | null
  category: EmailCategory | null
  needsReply: boolean | null
  processingStatus: ProcessingStatus
  isReplied: boolean
  isRead: boolean
  extractIntents: unknown
  receivedAt: string
  drafts: MailDraft[]
  latestPendingDraft: MailDraft | null
  notes: MailNote[]
  reminders: MailReminder[]
  meetings: MailMeeting[]
  attachments: MailAttachment[]
}

export type DraftDecision = "APPROVED" | "REJECTED" | "EDIT_SUGGESTION"

export type SeededEmail = {
  emailId: string
  subject: string
  inngestEvent: {
    name: "gmail/emails.process.requested"
    data: {
      userId: string
      emailId: string
    }
  }
}

export type SeedEmailsResult = {
  emails: SeededEmail[]
}

export type GmailReconcileInput = {
  integrationId: string
  from: string
  to: string
}

export type GmailReconcileResult = {
  accepted: true
}
