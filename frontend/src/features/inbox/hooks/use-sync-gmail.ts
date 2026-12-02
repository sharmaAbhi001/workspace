import { useMutation, useQueryClient } from "@tanstack/react-query"

import { inboxApi } from "../api/inbox.api"
import { inboxKeys } from "./inbox.keys"

const SYNC_LOOKBACK_DAYS = 30

function isoDate(date: Date) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, "0")
  const day = String(date.getDate()).padStart(2, "0")
  return `${year}-${month}-${day}`
}

function recentSyncRange() {
  const to = new Date()
  const from = new Date()
  from.setDate(from.getDate() - (SYNC_LOOKBACK_DAYS - 1))
  return { from: isoDate(from), to: isoDate(to) }
}

export function useSyncGmail() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (integrationIds: string[]) => {
      if (integrationIds.length === 0) {
        throw new Error("Connect Gmail in Integrations before syncing.")
      }

      const range = recentSyncRange()
      await Promise.all(
        integrationIds.map((integrationId) =>
          inboxApi.reconcile({ integrationId, ...range })
        )
      )

      return { count: integrationIds.length, ...range }
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: inboxKeys.lists() })
    },
  })
}
