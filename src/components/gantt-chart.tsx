'use client'

import { useState } from 'react'
import { TaskWithSubtasks } from '@/lib/types'
import { isTaskOverdue } from '@/lib/task-utils'
import { Badge } from '@/components/ui/badge'
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet'
import { TaskEditor } from './task-editor'

interface GanttChartProps {
  tasks: TaskWithSubtasks[]
  startDate: Date
  endDate: Date
  viewMode: 'month' | 'week'
}

export function GanttChart({ tasks, startDate, endDate, viewMode }: GanttChartProps) {
  const [selectedTask, setSelectedTask] = useState<TaskWithSubtasks | null>(null)
  
  const start = new Date(startDate)
  const end = new Date(endDate)
  const daysDiff = Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24))
  
  const getDayPosition = (date: Date) => {
    const diff = Math.ceil((date.getTime() - start.getTime()) / (1000 * 60 * 60 * 24))
    return Math.max(0, Math.min(diff, daysDiff))
  }
  
  const getTaskWidth = (taskStart: Date, taskEnd: Date) => {
    const startPos = getDayPosition(taskStart)
    const endPos = getDayPosition(taskEnd)
    return Math.max(1, endPos - startPos + 1)
  }
  
  const getStatusColor = (task: TaskWithSubtasks) => {
    if (task.status === 'done') return 'bg-green-500'
    if (task.status === 'blocked') return 'bg-red-500'
    if (isTaskOverdue(task)) return 'bg-orange-500'
    if (task.status === 'in_progress') return 'bg-blue-500'
    return 'bg-gray-400'
  }
  
  const renderTask = (task: TaskWithSubtasks, depth = 0) => {
    const startPos = getDayPosition(task.startDate)
    const width = getTaskWidth(task.startDate, task.endDate)
    const color = getStatusColor(task)
    
    return (
      <div key={task.id}>
        <div className="flex items-center gap-2 py-2 border-b">
          <div className="w-48 flex-shrink-0" style={{ paddingLeft: `${depth * 20}px` }}>
            <div className="text-sm font-medium truncate">{task.title}</div>
            <div className="flex gap-1 mt-1">
              <Badge variant={task.status === 'done' ? 'default' : 'secondary'} className="text-xs">
                {task.status}
              </Badge>
              {isTaskOverdue(task) && (
                <Badge variant="destructive" className="text-xs">Overdue</Badge>
              )}
            </div>
          </div>
          
          <div className="flex-1 relative h-8 bg-gray-50">
            <div
              className={`absolute top-1 h-6 rounded cursor-pointer hover:opacity-80 transition-opacity ${color}`}
              style={{
                left: `${(startPos / daysDiff) * 100}%`,
                width: `${(width / daysDiff) * 100}%`
              }}
              onClick={() => setSelectedTask(task)}
            >
              <div className="px-2 text-xs text-white truncate leading-6">
                {task.progress}%
              </div>
            </div>
          </div>
        </div>
        
        {task.subtasks.map(subtask => renderTask(subtask, depth + 1))}
      </div>
    )
  }
  
  const renderTimeHeader = () => {
    if (viewMode === 'month') {
      const months: Date[] = []
      const current = new Date(start)
      
      while (current <= end) {
        months.push(new Date(current))
        current.setMonth(current.getMonth() + 1)
      }
      
      return (
        <div className="flex border-b">
          <div className="w-48 flex-shrink-0 font-semibold p-2">Tasks</div>
          <div className="flex-1 flex">
            {months.map((month, i) => (
              <div key={i} className="flex-1 text-center p-2 border-l font-semibold">
                {month.toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}
              </div>
            ))}
          </div>
        </div>
      )
    }
    
    const days: Date[] = []
    const current = new Date(start)
    
    while (current <= end) {
      days.push(new Date(current))
      current.setDate(current.getDate() + 7)
    }
    
    return (
      <div className="flex border-b">
        <div className="w-48 flex-shrink-0 font-semibold p-2">Tasks</div>
        <div className="flex-1 flex">
          {days.map((day, i) => (
            <div key={i} className="flex-1 text-center p-2 border-l text-xs">
              {day.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
            </div>
          ))}
        </div>
      </div>
    )
  }
  
  return (
    <>
      <div className="border rounded-lg bg-white overflow-auto">
        {renderTimeHeader()}
        <div className="min-w-[800px]">
          {tasks.map(task => renderTask(task))}
        </div>
      </div>
      
      <Sheet open={!!selectedTask} onOpenChange={(open) => !open && setSelectedTask(null)}>
        <SheetContent className="w-full sm:max-w-xl overflow-y-auto">
          <SheetHeader>
            <SheetTitle>Edit Task</SheetTitle>
          </SheetHeader>
          {selectedTask && (
            <TaskEditor
              task={selectedTask}
              onClose={() => setSelectedTask(null)}
            />
          )}
        </SheetContent>
      </Sheet>
    </>
  )
}