import { z } from "zod";
import { EmailCategory, ProcessingStatus } from "../../generated/prisma/enums.js";

export const gmailReconcileBody = z
    .object({
        integrationId: z.string().uuid(),
        from: z.string().date(),
        to: z.string().date(),
    })
    .refine((data) => data.from <= data.to, {
        message: "`from` must be on or before `to`",
        path: ["from"],
    });

export type GmailReconcileBody = z.infer<typeof gmailReconcileBody>;

export const draftDecisionBody = z
    .object({
        decision: z.enum(["APPROVED", "REJECTED", "EDIT_SUGGESTION"]),
        instructions: z.string().trim().min(1).optional(),
    })
    .superRefine((data, ctx) => {
        if (data.decision === "EDIT_SUGGESTION" && !data.instructions) {
            ctx.addIssue({
                code: "custom",
                message: "`instructions` are required for EDIT_SUGGESTION",
                path: ["instructions"],
            });
        }
    });

export type DraftDecisionBody = z.infer<typeof draftDecisionBody>;

export const emailIdParams = z.object({
    emailId: z.string().uuid(),
});

export const draftDecisionParams = z.object({
    emailId: z.string().uuid(),
    draftId: z.string().uuid(),
});

export const listEmailsQuery = z.object({
    page: z.coerce.number().int().min(1).default(1),
    pageSize: z.coerce.number().int().min(1).max(50).default(20),
    category: z.enum(EmailCategory).optional(),
    processingStatus: z.enum(ProcessingStatus).optional(),
    needsReply: z
        .enum(["true", "false"])
        .transform((value) => value === "true")
        .optional(),
    q: z.string().trim().min(1).max(200).optional(),
});

export type ListEmailsQuery = z.infer<typeof listEmailsQuery>;

export const patchEmailBody = z
    .object({
        isRead: z.boolean().optional(),
    })
    .refine((data) => data.isRead !== undefined, {
        message: "`isRead` is required",
    });

export type PatchEmailBody = z.infer<typeof patchEmailBody>;

const seedEmailItem = z.object({
    fromEmail: z.string().email(),
    fromName: z.string().trim().min(1).max(120).optional(),
    subject: z.string().trim().min(1).max(300),
    body: z.string().trim().min(1).max(20_000),
});

export const seedEmailsBody = z
    .object({
        count: z.number().int().min(1).max(5).optional(),
        emails: z.array(seedEmailItem).min(1).max(5).optional(),
    })
    .refine((data) => !(data.count && data.emails), {
        message: "Provide either `count` or `emails`, not both",
    });

export type SeedEmailsBody = z.infer<typeof seedEmailsBody>;

export const reminderIdParams = z.object({
    reminderId: z.string().uuid(),
});

export const noteIdParams = z.object({
    noteId: z.string().uuid(),
});

export const patchReminderBody = z
    .object({
        isDone: z.boolean().optional(),
    })
    .refine((data) => data.isDone !== undefined, {
        message: "`isDone` is required",
    });

export type PatchReminderBody = z.infer<typeof patchReminderBody>;
