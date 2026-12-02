import { api } from "@/shared/api/axios-client"
import type { ApiSuccess } from "@/shared/api/types"

import type {
  DraftDecision,
  EmailDetail,
  EmailListParams,
  EmailListResult,
  GmailReconcileInput,
  GmailReconcileResult,
  SeedEmailsResult,
} from "../types"

function compactParams(params: EmailListParams) {
  const query: Record<string, string | number | boolean> = {}
  if (params.page) query.page = params.page
  if (params.pageSize) query.pageSize = params.pageSize
  if (params.category) query.category = params.category
  if (params.processingStatus) query.processingStatus = params.processingStatus
  if (params.needsReply !== undefined) query.needsReply = String(params.needsReply)
  if (params.q) query.q = params.q
  return query
}

export const inboxApi = {
  list: (params: EmailListParams = {}) =>
    api
      .get<ApiSuccess<EmailListResult>>("/api/v1/mail/emails", {
        params: compactParams(params),
      })
      .then((response) => {
        const data = response.data.data
        if (!data) throw new Error("Email list missing")
        return data
      }),

  get: (emailId: string) =>
    api
      .get<ApiSuccess<EmailDetail>>(`/api/v1/mail/emails/${emailId}`)
      .then((response) => {
        const data = response.data.data
        if (!data) throw new Error("Email missing")
        return data
      }),

  patchRead: (emailId: string, isRead: boolean) =>
    api
      .patch<ApiSuccess<{ id: string; isRead: boolean }>>(
        `/api/v1/mail/emails/${emailId}`,
        { isRead }
      )
      .then((response) => {
        const data = response.data.data
        if (!data) throw new Error("Email update missing")
        return data
      }),

  submitDecision: (
    emailId: string,
    draftId: string,
    input: { decision: DraftDecision; instructions?: string }
  ) =>
    api
      .post<
        ApiSuccess<{
          accepted: true
          draftId: string
          decision: DraftDecision
        }>
      >(`/api/v1/mail/emails/${emailId}/drafts/${draftId}/decision`, input)
      .then((response) => {
        const data = response.data.data
        if (!data) throw new Error("Draft decision missing")
        return data
      }),

  seed: (body: { count?: number } = { count: 2 }) =>
    api
      .post<ApiSuccess<SeedEmailsResult>>("/api/v1/mail/dev/seed-emails", body)
      .then((response) => {
        const data = response.data.data
        if (!data) throw new Error("Seed result missing")
        return data
      }),

  reconcile: (body: GmailReconcileInput) =>
    api
      .post<ApiSuccess<GmailReconcileResult>>("/api/v1/mail/gmail/reconcile", body)
      .then((response) => {
        const data = response.data.data
        if (!data?.accepted) throw new Error("Gmail sync was not accepted")
        return data
      }),
}
