import { useMutation, useQueryClient } from "@tanstack/react-query"

import { inboxApi } from "../api/inbox.api"
import { inboxKeys } from "./inbox.keys"

export function usePatchEmail() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (input: { emailId: string; isRead: boolean }) =>
      inboxApi.patchRead(input.emailId, input.isRead),
    onSuccess: async (_data, variables) => {
      await queryClient.invalidateQueries({ queryKey: inboxKeys.lists() })
      await queryClient.invalidateQueries({
        queryKey: inboxKeys.detail(variables.emailId),
      })
    },
  })
}
