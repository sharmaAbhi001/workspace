import type { EmailListParams } from "../types"

export const inboxKeys = {
  all: ["inbox"] as const,
  lists: () => [...inboxKeys.all, "list"] as const,
  list: (params: EmailListParams) => [...inboxKeys.lists(), params] as const,
  details: () => [...inboxKeys.all, "detail"] as const,
  detail: (emailId: string) => [...inboxKeys.details(), emailId] as const,
}
