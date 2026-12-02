import { useQuery } from "@tanstack/react-query"

import { inboxApi } from "../api/inbox.api"
import type { EmailListParams } from "../types"
import { inboxKeys } from "./inbox.keys"

function shouldPollList(params: EmailListParams, statuses?: string[]) {
  if (params.processingStatus === "PENDING" || params.processingStatus === "PROCESSING") {
    return true
  }
  return Boolean(
    statuses?.some((status) => status === "PENDING" || status === "PROCESSING")
  )
}

export function useEmailList(
  params: EmailListParams,
  options?: { poll?: boolean }
) {
  const poll = options?.poll ?? false

  return useQuery({
    queryKey: inboxKeys.list(params),
    queryFn: () => inboxApi.list(params),
    staleTime: 0,
    refetchInterval: (query) => {
      if (poll) return 2000
      const items = query.state.data?.items ?? []
      return shouldPollList(
        params,
        items.map((item) => item.processingStatus)
      )
        ? 2000
        : false
    },
  })
}
