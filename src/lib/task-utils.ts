import { TaskWithSubtasks, TaskStatus, DashboardMetrics } from './types'

export function isTaskOverdue(task: { endDate: Date; status: TaskStatus; actualCompletionDate: Date | null }): boolean {
  if (task.status === 'done' && task.actualCompletionDate) return false
  return new Date() > new Date(task.endDate)
}

export function getDaysOverdue(endDate: Date): number {
  const now = new Date()
  const end = new Date(endDate)
  if (now <= end) return 0
  const diff = now.getTime() - end.getTime()
  return Math.ceil(diff / (1000 * 60 * 60 * 24))
}

export function calculateTaskProgress(task: TaskWithSubtasks): number {
  if (task.subtasks.length === 0) {
    return task.progress
  }
  
  const totalProgress = task.subtasks.reduce((sum, subtask) => {
    return sum + calculateTaskProgress(subtask)
  }, 0)
  
  return Math.round(totalProgress / task.subtasks.length)
}

export function getAllLeafTasks(task: TaskWithSubtasks): TaskWithSubtasks[] {
  if (task.subtasks.length === 0) {
    return [task]
  }
  
  return task.subtasks.flatMap(subtask => getAllLeafTasks(subtask))
}

export function calculateDashboardMetrics(tasks: TaskWithSubtasks[]): DashboardMetrics {
  const leafTasks = tasks.flatMap(task => getAllLeafTasks(task))
  
  const totalTasks = leafTasks.length
  const completedTasks = leafTasks.filter(t => t.status === 'done').length
  const overdueTasks = leafTasks.filter(t => isTaskOverdue(t)).length
  const blockedTasks = leafTasks.filter(t => t.status === 'blocked').length
  
  const completionPercentage = totalTasks > 0
    ? Math.round((completedTasks / totalTasks) * 100)
    : 0
  
  const overdueTaskDetails = tasks
    .filter(t => isTaskOverdue(t))
    .map(t => ({
      id: t.id,
      title: t.title,
      daysOverdue: getDaysOverdue(t.endDate),
      latestReason: t.overdueReasons[0]?.reason || null,
      status: t.status as TaskStatus
    }))
    .sort((a, b) => b.daysOverdue - a.daysOverdue)
  
  return {
    totalTasks,
    completedTasks,
    overdueTasks,
    blockedTasks,
    completionPercentage,
    overdueTaskDetails
  }
}

export function validateTaskDates(startDate: Date, endDate: Date): string | null {
  if (endDate < startDate) {
    return 'End date must be on or after start date'
  }
  return null
}

export function validateTaskProgress(progress: number): string | null {
  if (progress < 0 || progress > 100) {
    return 'Progress must be between 0 and 100'
  }
  return null
}

export function validateTaskCompletion(
  status: TaskStatus,
  progress: number,
  actualCompletionDate: Date | null
): string | null {
  if (status === 'done') {
    if (progress !== 100) {
      return 'Completed tasks must have 100% progress'
    }
    if (!actualCompletionDate) {
      return 'Completed tasks must have an actual completion date'
    }
  }
  return null
}