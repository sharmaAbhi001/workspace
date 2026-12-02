import { useMutation, useQueryClient } from "@tanstack/react-query"

import { inboxApi } from "../api/inbox.api"
import type { DraftDecision } from "../types"
import { inboxKeys } from "./inbox.keys"

export function useDraftDecision(emailId: string | undefined) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (input: {
      draftId: string
      decision: DraftDecision
      instructions?: string
    }) => {
      if (!emailId) throw new Error("No email selected")
      return inboxApi.submitDecision(emailId, input.draftId, {
        decision: input.decision,
        instructions: input.instructions,
      })
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: inboxKeys.all })
    },
  })
}
