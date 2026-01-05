export type TaskStatus = 'not_started' | 'in_progress' | 'blocked' | 'done'
export type OverdueCategory = 'dependency' | 'scope_change' | 'resource' | 'blocked' | 'other'

export interface TaskWithSubtasks {
  id: string
  title: string
  description: string | null
  startDate: Date
  endDate: Date
  status: TaskStatus
  progress: number
  actualCompletionDate: Date | null
  quarterId: string | null
  parentTaskId: string | null
  createdAt: Date
  updatedAt: Date
  subtasks: TaskWithSubtasks[]
  overdueReasons: Array<{
    id: string
    reason: string
    category: OverdueCategory
    createdAt: Date
  }>
}

export interface QuarterWithTasks {
  id: string
  name: string
  startDate: Date
  endDate: Date
  tasks: TaskWithSubtasks[]
}

export interface DashboardMetrics {
  totalTasks: number
  completedTasks: number
  overdueTasks: number
  blockedTasks: number
  completionPercentage: number
  overdueTaskDetails: Array<{
    id: string
    title: string
    daysOverdue: number
    latestReason: string | null
    status: TaskStatus
  }>
}