import {
    ActiveGmailIntegration,
    AttentionBoard,
    DashboardReminder,
    DraftDecisionAccepted,
    EmailListQuery,
    EmailListResult,
    EmailWithDrafts,
    GmailReconcileAccepted,
    MailDraftSummary,
    SeedEmailInput,
    SeedEmailsResult,
} from "./mail.types.js";
import { DraftDecisionBody, GmailReconcileBody } from "./mail.schema.js";

export interface IMailRepository {
    findActiveGmailIntegration(
        userId: string,
        integrationId: string
    ): Promise<ActiveGmailIntegration | null>;

    findEmailWithDrafts(
        userId: string,
        emailId: string
    ): Promise<EmailWithDrafts | null>;

    listEmails(userId: string, query: EmailListQuery): Promise<EmailListResult>;

    updateEmailRead(
        userId: string,
        emailId: string,
        isRead: boolean
    ): Promise<{ id: string; isRead: boolean } | null>;

    createSeedEmails(
        userId: string,
        emails: SeedEmailInput[]
    ): Promise<{ id: string; subject: string }[]>;

    findPendingDraft(
        userId: string,
        emailId: string,
        draftId: string
    ): Promise<MailDraftSummary | null>;

    updateDraftDecision(
        draftId: string,
        decision: DraftDecisionBody["decision"],
        instructions?: string
    ): Promise<MailDraftSummary>;

    listAttention(userId: string): Promise<AttentionBoard>;

    updateReminderDone(
        userId: string,
        reminderId: string,
        isDone: boolean
    ): Promise<DashboardReminder | null>;

    deleteReminder(userId: string, reminderId: string): Promise<boolean>;

    deleteNote(userId: string, noteId: string): Promise<boolean>;
}

export interface IMailService {
    requestGmailReconcile(
        userId: string,
        input: GmailReconcileBody
    ): Promise<GmailReconcileAccepted>;

    getEmailWithDrafts(
        userId: string,
        emailId: string
    ): Promise<EmailWithDrafts>;

    listEmails(userId: string, query: EmailListQuery): Promise<EmailListResult>;

    updateEmailRead(
        userId: string,
        emailId: string,
        isRead: boolean
    ): Promise<{ id: string; isRead: boolean }>;

    seedEmails(
        userId: string,
        input: { count?: number; emails?: SeedEmailInput[] }
    ): Promise<SeedEmailsResult>;

    submitDraftDecision(
        userId: string,
        emailId: string,
        draftId: string,
        input: DraftDecisionBody
    ): Promise<DraftDecisionAccepted>;

    getAttentionBoard(userId: string): Promise<AttentionBoard>;

    updateReminderDone(
        userId: string,
        reminderId: string,
        isDone: boolean
    ): Promise<DashboardReminder>;

    deleteReminder(userId: string, reminderId: string): Promise<void>;

    deleteNote(userId: string, noteId: string): Promise<void>;
}
