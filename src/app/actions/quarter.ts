'use server'

import { prisma } from '@/lib/db'
import { revalidatePath } from 'next/cache'

export async function createQuarter(data: {
  name: string
  startDate: Date
  endDate: Date
}) {
  const quarter = await prisma.quarter.create({
    data: {
      name: data.name,
      startDate: data.startDate,
      endDate: data.endDate
    }
  })
  
  revalidatePath('/')
  return quarter
}

export async function getQuarters() {
  return await prisma.quarter.findMany({
    orderBy: { startDate: 'asc' },
    include: {
      tasks: {
        where: { parentTaskId: null },
        include: {
          subtasks: {
            include: {
              overdueReasons: { orderBy: { createdAt: 'desc' } }
            }
          },
          overdueReasons: { orderBy: { createdAt: 'desc' } }
        }
      }
    }
  })
}

export async function getQuarterById(id: string) {
  return await prisma.quarter.findUnique({
    where: { id },
    include: {
      tasks: {
        where: { parentTaskId: null },
        include: {
          subtasks: {
            include: {
              subtasks: true,
              overdueReasons: { orderBy: { createdAt: 'desc' } }
            }
          },
          overdueReasons: { orderBy: { createdAt: 'desc' } }
        }
      }
    }
  })
}

export async function deleteQuarter(id: string) {
  await prisma.quarter.delete({ where: { id } })
  revalidatePath('/')
}

export async function initializeDefaultQuarters() {
  const quarters = [
    { name: 'Q1 2025', startDate: new Date(2025, 0, 1), endDate: new Date(2025, 2, 31) },
    { name: 'Q2 2025', startDate: new Date(2025, 3, 1), endDate: new Date(2025, 5, 30) },
    { name: 'Q3 2025', startDate: new Date(2025, 6, 1), endDate: new Date(2025, 8, 30) },
    { name: 'Q4 2025', startDate: new Date(2025, 9, 1), endDate: new Date(2025, 11, 31) }
  ]
  
  for (const q of quarters) {
    await prisma.quarter.upsert({
      where: { name: q.name },
      update: {},
      create: q
    })
  }
  
  revalidatePath('/')
}