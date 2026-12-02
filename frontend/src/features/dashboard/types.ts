export type DashboardNote = {
  id: string
  title: string
  content: string
  emailId: string | null
  emailSubject: string | null
  createdAt: string
}

export type DashboardReminder = {
  id: string
  title: string
  description: string | null
  date: string
  isDone: boolean
  createdByAI: boolean
  emailId: string
  emailSubject: string | null
}

export type AttentionBoard = {
  notes: DashboardNote[]
  reminders: DashboardReminder[]
  openReminderCount: number
}
