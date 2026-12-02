import type {
    Decision,
    EmailCategory,
    MeetingStatus,
    ProcessingStatus,
    ScanStatus,
    Status,
} from "../../generated/prisma/enums.js";

export type ActiveGmailIntegration = {
    id: string;
    userId: string;
    provider: "GMAIL";
    status: "ACTIVE";
};

export type GmailReconcileAccepted = {
    accepted: true;
};

export type MailDraftSummary = {
    id: string;
    emailId: string;
    round: number;
    subject: string;
    body: string;
    decision: Decision;
    status: Status;
    aiModel: string;
    instructions: string | null;
    createdAt: Date;
    updatedAt: Date;
};

export type MailNoteSummary = {
    id: string;
    title: string;
    content: string;
    createdAt: Date;
};

export type MailReminderSummary = {
    id: string;
    title: string;
    description: string | null;
    date: Date;
    isDone: boolean;
    createdByAI: boolean;
};

export type MailMeetingSummary = {
    id: string;
    title: string;
    description: string | null;
    attendeeEmail: string;
    attendeeName: string | null;
    timezone: string;
    meetingLink: string;
    startTime: Date;
    endTime: Date;
    status: MeetingStatus;
    createdByAI: boolean;
};

export type MailAttachmentSummary = {
    id: string;
    filename: string;
    sizeBytes: number;
    mimeType: string;
    scanStatus: ScanStatus;
};

export type EmailWithDrafts = {
    id: string;
    subject: string;
    body: string;
    fromEmail: string | null;
    fromName: string | null;
    toEmail: string | null;
    category: string | null;
    needsReply: boolean | null;
    processingStatus: ProcessingStatus;
    isReplied: boolean;
    isRead: boolean;
    extractIntents: unknown;
    receivedAt: Date;
    drafts: MailDraftSummary[];
    latestPendingDraft: MailDraftSummary | null;
    notes: MailNoteSummary[];
    reminders: MailReminderSummary[];
    meetings: MailMeetingSummary[];
    attachments: MailAttachmentSummary[];
};

export type DraftDecisionAccepted = {
    accepted: true;
    draftId: string;
    decision: "APPROVED" | "REJECTED" | "EDIT_SUGGESTION";
};

export type EmailListItem = {
    id: string;
    subject: string;
    snippet: string;
    fromName: string | null;
    fromEmail: string | null;
    category: EmailCategory | null;
    processingStatus: ProcessingStatus;
    needsReply: boolean | null;
    isRead: boolean;
    isReplied: boolean;
    receivedAt: Date;
    hasPendingDraft: boolean;
    extractionCounts: {
        notes: number;
        reminders: number;
        meetings: number;
    };
};

export type EmailListCounts = {
    all: number;
    PENDING: number;
    PROCESSING: number;
    AWAITING_REVIEW: number;
    DONE: number;
    FAILED: number;
    categories: Partial<Record<EmailCategory, number>>;
};

export type EmailListResult = {
    items: EmailListItem[];
    page: number;
    pageSize: number;
    total: number;
    counts: EmailListCounts;
};

export type EmailListQuery = {
    page: number;
    pageSize: number;
    category?: EmailCategory;
    processingStatus?: ProcessingStatus;
    needsReply?: boolean;
    q?: string;
};

export type SeedEmailInput = {
    fromEmail: string;
    fromName?: string;
    subject: string;
    body: string;
};

export type SeededEmailPayload = {
    emailId: string;
    subject: string;
    inngestEvent: {
        name: "gmail/emails.process.requested";
        data: {
            userId: string;
            emailId: string;
        };
    };
};

export type SeedEmailsResult = {
    emails: SeededEmailPayload[];
};

export type DashboardNote = {
    id: string;
    title: string;
    content: string;
    emailId: string | null;
    emailSubject: string | null;
    createdAt: Date;
};

export type DashboardReminder = {
    id: string;
    title: string;
    description: string | null;
    date: Date;
    isDone: boolean;
    createdByAI: boolean;
    emailId: string;
    emailSubject: string | null;
};

export type AttentionBoard = {
    notes: DashboardNote[];
    reminders: DashboardReminder[];
    openReminderCount: number;
};
