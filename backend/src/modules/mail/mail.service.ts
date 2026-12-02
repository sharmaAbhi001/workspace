import { ApiError } from "../../utils/ApiError.js";
import {
    draftDecisionReceived,
    gmailEmailProcessingRequested,
    gmailReconcileRequested,
    inngest,
} from "../../inngest/client.js";
import { IMailRepository, IMailService } from "./mail.interface.js";
import { DraftDecisionBody, GmailReconcileBody } from "./mail.schema.js";
import {
    AttentionBoard,
    DashboardReminder,
    DraftDecisionAccepted,
    EmailListQuery,
    EmailListResult,
    EmailWithDrafts,
    GmailReconcileAccepted,
    SeedEmailInput,
    SeedEmailsResult,
} from "./mail.types.js";

const SAMPLE_SEED_EMAILS: SeedEmailInput[] = [
    {
        fromEmail: "rahul.sharma@example.com",
        fromName: "Rahul Sharma",
        subject: "Pricing for 10 seats",
        body: `Hi — could you share pricing for 10 seats and whether onboarding is included this quarter?

We would like to start next month if the numbers work. Please also send a reminder to follow up Friday if we have not decided.

Thanks,
Rahul`,
    },
    {
        fromEmail: "priya.nair@example.com",
        fromName: "Priya Nair",
        subject: "Can we meet Thursday about the launch?",
        body: `Hello,

Can we schedule a 30-minute call Thursday at 3pm IST to walk through the launch checklist? I will send a Meet link.

Also a note: the FAQ on refunds needs a one-line update before we go live.

Priya`,
    },
    {
        fromEmail: "deals@newsletter.example.com",
        fromName: "Weekly Deals",
        subject: "50% off this weekend only",
        body: `This week's promo codes and partner offers. Unsubscribe anytime.`,
    },
    {
        fromEmail: "ops@example.com",
        fromName: "Ops",
        subject: "Invoice #4821 paid",
        body: `Invoice 4821 for $240 was paid on 12 Nov. Receipt is attached in the original thread.`,
    },
    {
        fromEmail: "amelia@example.com",
        fromName: "Amelia Chen",
        subject: "Don't forget the contract follow-up",
        body: `Quick reminder: please send the signed MSA by Wednesday and confirm the kickoff date.

Note for yourself: they asked for a clause on data retention (12 months).`,
    },
];

export class MailService implements IMailService {
    constructor(private readonly mailRepository: IMailRepository) {}

    async requestGmailReconcile(
        userId: string,
        input: GmailReconcileBody
    ): Promise<GmailReconcileAccepted> {
        const integration = await this.mailRepository.findActiveGmailIntegration(
            userId,
            input.integrationId
        );

        if (!integration) {
            throw new ApiError("Active Gmail integration not found", 404);
        }

        await inngest.send(
            gmailReconcileRequested.create({
                userId,
                integrationId: integration.id,
                from: input.from,
                to: input.to,
            })
        );

        return { accepted: true };
    }

    async getEmailWithDrafts(
        userId: string,
        emailId: string
    ): Promise<EmailWithDrafts> {
        const email = await this.mailRepository.findEmailWithDrafts(
            userId,
            emailId
        );

        if (!email) {
            throw new ApiError("Email not found", 404);
        }

        return email;
    }

    async listEmails(
        userId: string,
        query: EmailListQuery
    ): Promise<EmailListResult> {
        return this.mailRepository.listEmails(userId, query);
    }

    async updateEmailRead(
        userId: string,
        emailId: string,
        isRead: boolean
    ): Promise<{ id: string; isRead: boolean }> {
        const updated = await this.mailRepository.updateEmailRead(
            userId,
            emailId,
            isRead
        );

        if (!updated) {
            throw new ApiError("Email not found", 404);
        }

        return updated;
    }

    async seedEmails(
        userId: string,
        input: { count?: number; emails?: SeedEmailInput[] }
    ): Promise<SeedEmailsResult> {
        const source =
            input.emails && input.emails.length > 0
                ? input.emails
                : SAMPLE_SEED_EMAILS.slice(0, input.count ?? 2);

        const created = await this.mailRepository.createSeedEmails(
            userId,
            source
        );

        await inngest.send(
            created.map((row) =>
                gmailEmailProcessingRequested.create({
                    userId,
                    emailId: row.id,
                })
            )
        );

        return {
            emails: created.map((row) => ({
                emailId: row.id,
                subject: row.subject,
                inngestEvent: {
                    name: "gmail/emails.process.requested",
                    data: {
                        userId,
                        emailId: row.id,
                    },
                },
            })),
        };
    }

    async submitDraftDecision(
        userId: string,
        emailId: string,
        draftId: string,
        input: DraftDecisionBody
    ): Promise<DraftDecisionAccepted> {
        const draft = await this.mailRepository.findPendingDraft(
            userId,
            emailId,
            draftId
        );

        if (!draft) {
            throw new ApiError("Pending draft not found", 404);
        }

        await this.mailRepository.updateDraftDecision(
            draft.id,
            input.decision,
            input.instructions
        );

        await inngest.send(
            draftDecisionReceived.create({
                userId,
                emailId,
                draftId: draft.id,
                decision: input.decision,
                ...(input.instructions
                    ? { instructions: input.instructions }
                    : {}),
            })
        );

        return {
            accepted: true,
            draftId: draft.id,
            decision: input.decision,
        };
    }

    async getAttentionBoard(userId: string): Promise<AttentionBoard> {
        return this.mailRepository.listAttention(userId);
    }

    async updateReminderDone(
        userId: string,
        reminderId: string,
        isDone: boolean
    ): Promise<DashboardReminder> {
        const updated = await this.mailRepository.updateReminderDone(
            userId,
            reminderId,
            isDone
        );

        if (!updated) {
            throw new ApiError("Reminder not found", 404);
        }

        return updated;
    }

    async deleteReminder(userId: string, reminderId: string): Promise<void> {
        const deleted = await this.mailRepository.deleteReminder(
            userId,
            reminderId
        );

        if (!deleted) {
            throw new ApiError("Reminder not found", 404);
        }
    }

    async deleteNote(userId: string, noteId: string): Promise<void> {
        const deleted = await this.mailRepository.deleteNote(userId, noteId);

        if (!deleted) {
            throw new ApiError("Note not found", 404);
        }
    }
}
