import { randomUUID } from "node:crypto";
import { prisma } from "../../config/database/client.js";
import { htmlToReadableText } from "../../utils/email-body.js";
import type { Prisma } from "../../generated/prisma/client.js";
import { ProcessingStatus } from "../../generated/prisma/enums.js";
import { IMailRepository } from "./mail.interface.js";
import { DraftDecisionBody } from "./mail.schema.js";
import {
    ActiveGmailIntegration,
    AttentionBoard,
    DashboardReminder,
    EmailListCounts,
    EmailListQuery,
    EmailListResult,
    EmailWithDrafts,
    MailDraftSummary,
    SeedEmailInput,
} from "./mail.types.js";

const SNIPPET_LENGTH = 160;

const draftSelect = {
    id: true,
    emailId: true,
    round: true,
    subject: true,
    body: true,
    decision: true,
    status: true,
    aiModel: true,
    instructions: true,
    createdAt: true,
    updatedAt: true,
} as const;

function snippet(body: string): string {
    const text = htmlToReadableText(body).replace(/\s+/g, " ").trim();
    if (text.length <= SNIPPET_LENGTH) return text;
    return `${text.slice(0, SNIPPET_LENGTH - 1)}…`;
}

const emptyStatusCounts = (): Omit<EmailListCounts, "all" | "categories"> => ({
    PENDING: 0,
    PROCESSING: 0,
    AWAITING_REVIEW: 0,
    DONE: 0,
    FAILED: 0,
});

export class MailRepository implements IMailRepository {
    async findActiveGmailIntegration(
        userId: string,
        integrationId: string
    ): Promise<ActiveGmailIntegration | null> {
        const row = await prisma.integration.findFirst({
            where: {
                id: integrationId,
                userId,
                provider: "GMAIL",
                status: "ACTIVE",
            },
            select: {
                id: true,
                userId: true,
                provider: true,
                status: true,
            },
        });

        if (!row || row.provider !== "GMAIL" || row.status !== "ACTIVE") {
            return null;
        }

        return {
            id: row.id,
            userId: row.userId,
            provider: "GMAIL",
            status: "ACTIVE",
        };
    }

    async findEmailWithDrafts(
        userId: string,
        emailId: string
    ): Promise<EmailWithDrafts | null> {
        const email = await prisma.email.findFirst({
            where: { id: emailId, userId },
            select: {
                id: true,
                subject: true,
                body: true,
                fromEmail: true,
                fromName: true,
                toEmail: true,
                category: true,
                needsReply: true,
                processingStatus: true,
                isReplied: true,
                isRead: true,
                extractIntents: true,
                receivedAt: true,
                aiwrittenEamils: {
                    orderBy: { round: "asc" },
                    select: draftSelect,
                },
                notes: {
                    orderBy: { createdAt: "asc" },
                    select: {
                        id: true,
                        title: true,
                        content: true,
                        createdAt: true,
                    },
                },
                reminders: {
                    orderBy: { date: "asc" },
                    select: {
                        id: true,
                        title: true,
                        description: true,
                        date: true,
                        isDone: true,
                        createdByAI: true,
                    },
                },
                meetings: {
                    orderBy: { startTime: "asc" },
                    select: {
                        id: true,
                        title: true,
                        description: true,
                        attendeeEmail: true,
                        attendeeName: true,
                        timezone: true,
                        meetingLink: true,
                        startTime: true,
                        endTime: true,
                        status: true,
                        createdByAI: true,
                    },
                },
                attachment: {
                    orderBy: { createdAt: "asc" },
                    select: {
                        id: true,
                        filename: true,
                        sizeBytes: true,
                        mimeType: true,
                        scanStatus: true,
                    },
                },
            },
        });

        if (!email) return null;

        const drafts = email.aiwrittenEamils;
        const latestPendingDraft =
            [...drafts].reverse().find((d) => d.decision === "PENDING") ?? null;

        return {
            id: email.id,
            subject: email.subject,
            body: htmlToReadableText(email.body),
            fromEmail: email.fromEmail,
            fromName: email.fromName,
            toEmail: email.toEmail,
            category: email.category,
            needsReply: email.needsReply,
            processingStatus: email.processingStatus,
            isReplied: email.isReplied,
            isRead: email.isRead,
            extractIntents: email.extractIntents,
            receivedAt: email.receivedAt,
            drafts,
            latestPendingDraft,
            notes: email.notes,
            reminders: email.reminders,
            meetings: email.meetings,
            attachments: email.attachment,
        };
    }

    async listEmails(
        userId: string,
        query: EmailListQuery
    ): Promise<EmailListResult> {
        const where: Prisma.EmailWhereInput = { userId };

        if (query.category) where.category = query.category;
        if (query.processingStatus) {
            where.processingStatus = query.processingStatus;
        }
        if (query.needsReply !== undefined) {
            where.needsReply = query.needsReply;
        }
        if (query.q) {
            where.OR = [
                { subject: { contains: query.q, mode: "insensitive" } },
                { fromEmail: { contains: query.q, mode: "insensitive" } },
                { fromName: { contains: query.q, mode: "insensitive" } },
            ];
        }

        const skip = (query.page - 1) * query.pageSize;

        const [rows, total, statusGroups, categoryGroups] = await prisma.$transaction([
            prisma.email.findMany({
                where,
                orderBy: { receivedAt: "desc" },
                skip,
                take: query.pageSize,
                select: {
                    id: true,
                    subject: true,
                    body: true,
                    fromName: true,
                    fromEmail: true,
                    category: true,
                    processingStatus: true,
                    needsReply: true,
                    isRead: true,
                    isReplied: true,
                    receivedAt: true,
                    _count: {
                        select: {
                            notes: true,
                            reminders: true,
                            meetings: true,
                            aiwrittenEamils: {
                                where: { decision: "PENDING" },
                            },
                        },
                    },
                },
            }),
            prisma.email.count({ where }),
            prisma.email.groupBy({
                by: ["processingStatus"],
                where: { userId },
                _count: { _all: true },
            }),
            prisma.email.groupBy({
                by: ["category"],
                where: { userId },
                _count: { _all: true },
            }),
        ]);

        const statusCounts = emptyStatusCounts();
        let all = 0;
        for (const group of statusGroups) {
            statusCounts[group.processingStatus] = group._count._all;
            all += group._count._all;
        }

        const categories: EmailListCounts["categories"] = {};
        for (const group of categoryGroups) {
            if (!group.category) continue;
            categories[group.category] = group._count._all;
        }

        return {
            items: rows.map((row) => ({
                id: row.id,
                subject: row.subject,
                snippet: snippet(row.body),
                fromName: row.fromName,
                fromEmail: row.fromEmail,
                category: row.category,
                processingStatus: row.processingStatus,
                needsReply: row.needsReply,
                isRead: row.isRead,
                isReplied: row.isReplied,
                receivedAt: row.receivedAt,
                hasPendingDraft: row._count.aiwrittenEamils > 0,
                extractionCounts: {
                    notes: row._count.notes,
                    reminders: row._count.reminders,
                    meetings: row._count.meetings,
                },
            })),
            page: query.page,
            pageSize: query.pageSize,
            total,
            counts: {
                all,
                ...statusCounts,
                categories,
            },
        };
    }

    async updateEmailRead(
        userId: string,
        emailId: string,
        isRead: boolean
    ): Promise<{ id: string; isRead: boolean } | null> {
        const existing = await prisma.email.findFirst({
            where: { id: emailId, userId },
            select: { id: true },
        });

        if (!existing) return null;

        return prisma.email.update({
            where: { id: emailId },
            data: { isRead },
            select: { id: true, isRead: true },
        });
    }

    async createSeedEmails(
        userId: string,
        emails: SeedEmailInput[]
    ): Promise<{ id: string; subject: string }[]> {
        const created: { id: string; subject: string }[] = [];

        for (const email of emails) {
            const row = await prisma.email.create({
                data: {
                    userId,
                    providerId: `seed-${randomUUID()}`,
                    subject: email.subject,
                    body: email.body,
                    fromEmail: email.fromEmail,
                    fromName: email.fromName ?? null,
                    processingStatus: ProcessingStatus.PENDING,
                    processingStartedAt: null,
                    receivedAt: new Date(),
                },
                select: { id: true, subject: true },
            });
            created.push(row);
        }

        return created;
    }

    async findPendingDraft(
        userId: string,
        emailId: string,
        draftId: string
    ): Promise<MailDraftSummary | null> {
        return prisma.aIWrittenEmail.findFirst({
            where: {
                id: draftId,
                emailId,
                userId,
                decision: "PENDING",
            },
            select: draftSelect,
        });
    }

    async updateDraftDecision(
        draftId: string,
        decision: DraftDecisionBody["decision"],
        instructions?: string
    ): Promise<MailDraftSummary> {
        return prisma.aIWrittenEmail.update({
            where: { id: draftId },
            data: {
                decision,
                instructions: instructions ?? null,
            },
            select: draftSelect,
        });
    }

    async listAttention(userId: string): Promise<AttentionBoard> {
        const reminderSelect = {
            id: true,
            title: true,
            description: true,
            date: true,
            isDone: true,
            createdByAI: true,
            emailId: true,
            email: { select: { subject: true } },
        } as const;

        const [notes, reminders, openReminderCount] = await prisma.$transaction([
            prisma.note.findMany({
                where: { userId },
                orderBy: { createdAt: "desc" },
                select: {
                    id: true,
                    title: true,
                    content: true,
                    emailId: true,
                    createdAt: true,
                    email: { select: { subject: true } },
                },
            }),
            prisma.reminder.findMany({
                where: { userId },
                orderBy: [{ isDone: "asc" }, { date: "asc" }],
                select: reminderSelect,
            }),
            prisma.reminder.count({
                where: { userId, isDone: false },
            }),
        ]);

        return {
            notes: notes.map((note) => ({
                id: note.id,
                title: note.title,
                content: note.content,
                emailId: note.emailId,
                emailSubject: note.email?.subject ?? null,
                createdAt: note.createdAt,
            })),
            reminders: reminders.map((reminder) => ({
                id: reminder.id,
                title: reminder.title,
                description: reminder.description,
                date: reminder.date,
                isDone: reminder.isDone,
                createdByAI: reminder.createdByAI,
                emailId: reminder.emailId,
                emailSubject: reminder.email?.subject ?? null,
            })),
            openReminderCount,
        };
    }

    async updateReminderDone(
        userId: string,
        reminderId: string,
        isDone: boolean
    ): Promise<DashboardReminder | null> {
        const existing = await prisma.reminder.findFirst({
            where: { id: reminderId, userId },
            select: { id: true },
        });

        if (!existing) return null;

        const reminder = await prisma.reminder.update({
            where: { id: reminderId },
            data: { isDone },
            select: {
                id: true,
                title: true,
                description: true,
                date: true,
                isDone: true,
                createdByAI: true,
                emailId: true,
                email: { select: { subject: true } },
            },
        });

        return {
            id: reminder.id,
            title: reminder.title,
            description: reminder.description,
            date: reminder.date,
            isDone: reminder.isDone,
            createdByAI: reminder.createdByAI,
            emailId: reminder.emailId,
            emailSubject: reminder.email?.subject ?? null,
        };
    }

    async deleteReminder(userId: string, reminderId: string): Promise<boolean> {
        const result = await prisma.reminder.deleteMany({
            where: { id: reminderId, userId },
        });
        return result.count > 0;
    }

    async deleteNote(userId: string, noteId: string): Promise<boolean> {
        const result = await prisma.note.deleteMany({
            where: { id: noteId, userId },
        });
        return result.count > 0;
    }
}
