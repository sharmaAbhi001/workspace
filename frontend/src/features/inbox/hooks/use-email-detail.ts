import { useQuery } from "@tanstack/react-query"

import { inboxApi } from "../api/inbox.api"
import { inboxKeys } from "./inbox.keys"

export function useEmailDetail(emailId: string | undefined) {
  return useQuery({
    queryKey: inboxKeys.detail(emailId ?? ""),
    queryFn: () => inboxApi.get(emailId!),
    enabled: Boolean(emailId),
    staleTime: 0,
    refetchInterval: (query) => {
      const email = query.state.data
      if (!email) return false
      const waitingPipeline =
        email.processingStatus === "PENDING" ||
        email.processingStatus === "PROCESSING"
      const waitingNextDraft =
        email.processingStatus === "AWAITING_REVIEW" && !email.latestPendingDraft
      return waitingPipeline || waitingNextDraft ? 2000 : false
    },
  })
}
