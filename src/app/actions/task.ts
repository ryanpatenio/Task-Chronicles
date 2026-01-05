'use server'

import { prisma } from '@/lib/db'
import { revalidatePath } from 'next/cache'
import type { TaskStatus } from '@/lib/types'

export async function createTask(data: {
  title: string
  description?: string
  startDate: Date
  endDate: Date
  status?: TaskStatus
  progress?: number
  quarterId?: string
  parentTaskId?: string
}) {
  const task = await prisma.task.create({
    data: {
      title: data.title,
      description: data.description,
      startDate: data.startDate,
      endDate: data.endDate,
      status: data.status || 'not_started',
      progress: data.progress || 0,
      quarterId: data.quarterId,
      parentTaskId: data.parentTaskId
    },
    include: {
      subtasks: true,
      overdueReasons: true
    }
  })
  
  if (data.parentTaskId) {
    await updateParentTaskDates(data.parentTaskId)
  }
  
  revalidatePath('/')
  return task
}

export async function updateTask(id: string, data: {
  title?: string
  description?: string
  startDate?: Date
  endDate?: Date
  status?: TaskStatus
  progress?: number
  actualCompletionDate?: Date | null
  quarterId?: string
}) {
  const task = await prisma.task.update({
    where: { id },
    data,
    include: {
      subtasks: true,
      overdueReasons: true,
      parentTask: true
    }
  })
  
  if (task.parentTaskId) {
    await updateParentTaskProgress(task.parentTaskId)
    await updateParentTaskDates(task.parentTaskId)
  }
  
  if (task.subtasks.length > 0) {
    const allComplete = task.subtasks.every(st => st.status === 'done')
    if (allComplete && task.status !== 'done') {
      await prisma.task.update({
        where: { id },
        data: {
          status: 'done',
          progress: 100,
          actualCompletionDate: new Date()
        }
      })
    }
  }
  
  revalidatePath('/')
  return task
}

async function updateParentTaskProgress(parentId: string) {
  const parent = await prisma.task.findUnique({
    where: { id: parentId },
    include: { subtasks: true }
  })
  
  if (!parent || parent.subtasks.length === 0) return
  
  const avgProgress = Math.round(
    parent.subtasks.reduce((sum, st) => sum + st.progress, 0) / parent.subtasks.length
  )
  
  await prisma.task.update({
    where: { id: parentId },
    data: { progress: avgProgress }
  })
}

async function updateParentTaskDates(parentId: string) {
  const parent = await prisma.task.findUnique({
    where: { id: parentId },
    include: { subtasks: true }
  })
  
  if (!parent || parent.subtasks.length === 0) return
  
  const minStart = new Date(Math.min(...parent.subtasks.map(st => st.startDate.getTime())))
  const maxEnd = new Date(Math.max(...parent.subtasks.map(st => st.endDate.getTime())))
  
  await prisma.task.update({
    where: { id: parentId },
    data: {
      startDate: minStart,
      endDate: maxEnd
    }
  })
}

export async function deleteTask(id: string) {
  const task = await prisma.task.findUnique({
    where: { id },
    select: { parentTaskId: true }
  })
  
  await prisma.task.delete({ where: { id } })
  
  if (task?.parentTaskId) {
    await updateParentTaskProgress(task.parentTaskId)
  }
  
  revalidatePath('/')
}

export async function addOverdueReason(taskId: string, data: {
  reason: string
  category: string
}) {
  const reason = await prisma.overdueReason.create({
    data: {
      taskId,
      reason: data.reason,
      category: data.category
    }
  })
  
  revalidatePath('/')
  return reason
}

export async function getAllTasks() {
  return await prisma.task.findMany({
    where: { parentTaskId: null },
    include: {
      subtasks: {
        include: {
          overdueReasons: { orderBy: { createdAt: 'desc' } }
        }
      },
      overdueReasons: { orderBy: { createdAt: 'desc' } },
      quarter: true
    },
    orderBy: { startDate: 'asc' }
  })
}