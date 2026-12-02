import { useMutation, useQueryClient } from "@tanstack/react-query"

import { inboxApi } from "../api/inbox.api"
import { inboxKeys } from "./inbox.keys"

export function useSeedEmails() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: () => inboxApi.seed({ count: 2 }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: inboxKeys.lists() })
    },
  })
}
