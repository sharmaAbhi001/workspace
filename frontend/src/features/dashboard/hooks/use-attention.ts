import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"

import { attentionApi } from "../api/attention.api"
import type { AttentionBoard } from "../types"
import { attentionKeys } from "./attention.keys"

function countOpen(reminders: AttentionBoard["reminders"]) {
  return reminders.filter((item) => !item.isDone).length
}

export function useAttentionBoard() {
  return useQuery({
    queryKey: attentionKeys.board(),
    queryFn: () => attentionApi.get(),
    staleTime: 0,
  })
}

export function useReminderDone() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (input: { reminderId: string; isDone: boolean }) =>
      attentionApi.setReminderDone(input.reminderId, input.isDone),
    onMutate: async (input) => {
      await queryClient.cancelQueries({ queryKey: attentionKeys.board() })
      const previous = queryClient.getQueryData<AttentionBoard>(
        attentionKeys.board()
      )
      queryClient.setQueryData<AttentionBoard>(attentionKeys.board(), (current) => {
        if (!current) return current
        const reminders = current.reminders.map((item) =>
          item.id === input.reminderId
            ? { ...item, isDone: input.isDone }
            : item
        )
        return {
          ...current,
          reminders,
          openReminderCount: countOpen(reminders),
        }
      })
      return { previous }
    },
    onError: (_error, _input, context) => {
      if (context?.previous) {
        queryClient.setQueryData(attentionKeys.board(), context.previous)
      }
    },
    onSettled: async () => {
      await queryClient.invalidateQueries({ queryKey: attentionKeys.board() })
    },
  })
}

export function useDeleteReminder() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (reminderId: string) => attentionApi.deleteReminder(reminderId),
    onMutate: async (reminderId) => {
      await queryClient.cancelQueries({ queryKey: attentionKeys.board() })
      const previous = queryClient.getQueryData<AttentionBoard>(
        attentionKeys.board()
      )
      queryClient.setQueryData<AttentionBoard>(attentionKeys.board(), (current) => {
        if (!current) return current
        const reminders = current.reminders.filter((item) => item.id !== reminderId)
        return {
          ...current,
          reminders,
          openReminderCount: countOpen(reminders),
        }
      })
      return { previous }
    },
    onError: (_error, _input, context) => {
      if (context?.previous) {
        queryClient.setQueryData(attentionKeys.board(), context.previous)
      }
    },
    onSettled: async () => {
      await queryClient.invalidateQueries({ queryKey: attentionKeys.board() })
    },
  })
}

export function useDeleteNote() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (noteId: string) => attentionApi.deleteNote(noteId),
    onMutate: async (noteId) => {
      await queryClient.cancelQueries({ queryKey: attentionKeys.board() })
      const previous = queryClient.getQueryData<AttentionBoard>(
        attentionKeys.board()
      )
      queryClient.setQueryData<AttentionBoard>(attentionKeys.board(), (current) => {
        if (!current) return current
        return {
          ...current,
          notes: current.notes.filter((item) => item.id !== noteId),
        }
      })
      return { previous }
    },
    onError: (_error, _input, context) => {
      if (context?.previous) {
        queryClient.setQueryData(attentionKeys.board(), context.previous)
      }
    },
    onSettled: async () => {
      await queryClient.invalidateQueries({ queryKey: attentionKeys.board() })
    },
  })
}
