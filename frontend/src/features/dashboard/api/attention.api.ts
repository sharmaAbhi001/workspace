import { api } from "@/shared/api/axios-client"
import type { ApiSuccess } from "@/shared/api/types"

import type { AttentionBoard, DashboardReminder } from "../types"

export const attentionApi = {
  get: () =>
    api
      .get<ApiSuccess<AttentionBoard>>("/api/v1/mail/attention")
      .then((response) => {
        const data = response.data.data
        if (!data) throw new Error("Attention board missing")
        return data
      }),

  setReminderDone: (reminderId: string, isDone: boolean) =>
    api
      .patch<ApiSuccess<DashboardReminder>>(
        `/api/v1/mail/reminders/${reminderId}`,
        { isDone }
      )
      .then((response) => {
        const data = response.data.data
        if (!data) throw new Error("Reminder update missing")
        return data
      }),

  deleteReminder: (reminderId: string) =>
    api.delete(`/api/v1/mail/reminders/${reminderId}`).then(() => undefined),

  deleteNote: (noteId: string) =>
    api.delete(`/api/v1/mail/notes/${noteId}`).then(() => undefined),
}
