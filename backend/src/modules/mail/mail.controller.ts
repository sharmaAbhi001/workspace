import { Request, Response } from "express";
import { ApiError } from "../../utils/ApiError.js";
import { ApiResponse } from "../../utils/ApiResponse.js";
import {
    draftDecisionBody,
    draftDecisionParams,
    emailIdParams,
    gmailReconcileBody,
    listEmailsQuery,
    noteIdParams,
    patchEmailBody,
    patchReminderBody,
    reminderIdParams,
    seedEmailsBody,
} from "./mail.schema.js";
import { MailService } from "./mail.service.js";

export class MailController {
    constructor(private readonly service: MailService) {}

    reconcileGmail = async (req: Request, res: Response) => {
        const userId = req.user!.id;
        const parsed = gmailReconcileBody.safeParse(req.body);

        if (!parsed.success) {
            throw new ApiError("Invalid reconcile request", 400);
        }

        const result = await this.service.requestGmailReconcile(userId, parsed.data);

        return res
            .status(202)
            .json(new ApiResponse("gmail reconcile accepted", 202, result, true));
    };

    listEmails = async (req: Request, res: Response) => {
        const userId = req.user!.id;
        const parsed = listEmailsQuery.safeParse(req.query);

        if (!parsed.success) {
            throw new ApiError("Invalid email list query", 400);
        }

        const result = await this.service.listEmails(userId, parsed.data);

        return res
            .status(200)
            .json(new ApiResponse("emails listed", 200, result, true));
    };

    getEmail = async (req: Request, res: Response) => {
        const userId = req.user!.id;
        const params = emailIdParams.safeParse(req.params);

        if (!params.success) {
            throw new ApiError("Invalid email id", 400);
        }

        const result = await this.service.getEmailWithDrafts(
            userId,
            params.data.emailId
        );

        return res
            .status(200)
            .json(new ApiResponse("email fetched", 200, result, true));
    };

    patchEmail = async (req: Request, res: Response) => {
        const userId = req.user!.id;
        const params = emailIdParams.safeParse(req.params);
        const body = patchEmailBody.safeParse(req.body);

        if (!params.success) {
            throw new ApiError("Invalid email id", 400);
        }

        if (!body.success || body.data.isRead === undefined) {
            throw new ApiError("Invalid email patch", 400);
        }

        const result = await this.service.updateEmailRead(
            userId,
            params.data.emailId,
            body.data.isRead
        );

        return res
            .status(200)
            .json(new ApiResponse("email updated", 200, result, true));
    };

    seedEmails = async (req: Request, res: Response) => {
        if (process.env.NODE_ENV === "production") {
            throw new ApiError("Not found", 404);
        }

        const userId = req.user!.id;
        const parsed = seedEmailsBody.safeParse(req.body ?? {});

        if (!parsed.success) {
            throw new ApiError("Invalid seed request", 400);
        }

        const result = await this.service.seedEmails(userId, parsed.data);

        return res
            .status(201)
            .json(new ApiResponse("sample emails created", 201, result, true));
    };

    submitDraftDecision = async (req: Request, res: Response) => {
        const userId = req.user!.id;
        const params = draftDecisionParams.safeParse(req.params);
        const body = draftDecisionBody.safeParse(req.body);

        if (!params.success) {
            throw new ApiError("Invalid email/draft id", 400);
        }

        if (!body.success) {
            throw new ApiError("Invalid draft decision", 400);
        }

        const result = await this.service.submitDraftDecision(
            userId,
            params.data.emailId,
            params.data.draftId,
            body.data
        );

        return res
            .status(202)
            .json(new ApiResponse("draft decision accepted", 202, result, true));
    };

    getAttention = async (req: Request, res: Response) => {
        const userId = req.user!.id;
        const result = await this.service.getAttentionBoard(userId);

        return res
            .status(200)
            .json(new ApiResponse("attention board", 200, result, true));
    };

    patchReminder = async (req: Request, res: Response) => {
        const userId = req.user!.id;
        const params = reminderIdParams.safeParse(req.params);
        const body = patchReminderBody.safeParse(req.body);

        if (!params.success) {
            throw new ApiError("Invalid reminder id", 400);
        }

        if (!body.success || body.data.isDone === undefined) {
            throw new ApiError("Invalid reminder patch", 400);
        }

        const result = await this.service.updateReminderDone(
            userId,
            params.data.reminderId,
            body.data.isDone
        );

        return res
            .status(200)
            .json(new ApiResponse("reminder updated", 200, result, true));
    };

    removeReminder = async (req: Request, res: Response) => {
        const userId = req.user!.id;
        const params = reminderIdParams.safeParse(req.params);

        if (!params.success) {
            throw new ApiError("Invalid reminder id", 400);
        }

        await this.service.deleteReminder(userId, params.data.reminderId);

        return res
            .status(200)
            .json(new ApiResponse("reminder removed", 200, { ok: true }, true));
    };

    removeNote = async (req: Request, res: Response) => {
        const userId = req.user!.id;
        const params = noteIdParams.safeParse(req.params);

        if (!params.success) {
            throw new ApiError("Invalid note id", 400);
        }

        await this.service.deleteNote(userId, params.data.noteId);

        return res
            .status(200)
            .json(new ApiResponse("note removed", 200, { ok: true }, true));
    };
}
