'use client'

import { useState } from 'react'
import { TaskWithSubtasks, TaskStatus, OverdueCategory } from '@/lib/types'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { addOverdueReason, createTask, deleteTask, updateTask } from '@/app/actions/task'
import { toast } from 'sonner'

interface TaskEditorProps {
  task: TaskWithSubtasks
  onClose: () => void
}

export function TaskEditor({ task, onClose }: TaskEditorProps) {
  const [title, setTitle] = useState(task.title)
  const [description, setDescription] = useState(task.description || '')
  const [startDate, setStartDate] = useState(task.startDate.toISOString().split('T')[0])
  const [endDate, setEndDate] = useState(task.endDate.toISOString().split('T')[0])
  const [status, setStatus] = useState<TaskStatus>(task.status as TaskStatus)
  const [progress, setProgress] = useState(task.progress)
  
  const [newSubtaskTitle, setNewSubtaskTitle] = useState('')
  const [newReasonText, setNewReasonText] = useState('')
  const [newReasonCategory, setNewReasonCategory] = useState<OverdueCategory>('other')
  
  const [saving, setSaving] = useState(false)
  
  const hasSubtasks = task.subtasks.length > 0
  
  const handleSave = async () => {
    setSaving(true)
    try {
      const updateData: any = {
        title,
        description,
        startDate: new Date(startDate),
        endDate: new Date(endDate),
        status,
      }
      
      if (!hasSubtasks) {
        updateData.progress = progress
      }
      
      if (status === 'done') {
        updateData.actualCompletionDate = new Date()
        updateData.progress = 100
      }
      
      await updateTask(task.id, updateData)
      
      toast('Task updated');
      
      onClose()
    } catch (error) {
      toast.error('Failed to update task');
    } finally {
      setSaving(false)
    }
  }
  
  const handleAddSubtask = async () => {
    if (!newSubtaskTitle.trim()) return
    
    try {
      await createTask({
        title: newSubtaskTitle,
        startDate: new Date(startDate),
        endDate: new Date(endDate),
        parentTaskId: task.id,
        quarterId: task.quarterId || undefined,
      })
      
      setNewSubtaskTitle('')
      toast("New subtask created successfully");
    } catch (error) {
      toast.error('Failed to add subtask');
    }
  }
  
  const handleAddReason = async () => {
    if (!newReasonText.trim()) return
    
    try {
      await addOverdueReason(task.id, {
        reason: newReasonText,
        category: newReasonCategory,
      })
      
      setNewReasonText('')
      toast("Reason added, Overdue reason recorded");
    } catch (error) {
      toast.error('Failed to add reason');
    }
  }
  
  const handleDelete = async () => {
    if (!confirm('Are you sure you want to delete this task?')) return
    
    try {
      await deleteTask(task.id)
      toast("Task removed Successfully!");
      onClose()
    } catch (error) {
      toast.error('Failed to delete task')
    }
  }
  
  return (
    <div className="space-y-6 py-4">
      <div className="space-y-4">
        <div>
          <Label htmlFor="title">Title</Label>
          <Input
            id="title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
        </div>
        
        <div>
          <Label htmlFor="description">Description</Label>
          <Textarea
            id="description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={3}
          />
        </div>
        
        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label htmlFor="startDate">Start Date</Label>
            <Input
              id="startDate"
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
            />
          </div>
          
          <div>
            <Label htmlFor="endDate">End Date</Label>
            <Input
              id="endDate"
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
            />
          </div>
        </div>
        
        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label htmlFor="status">Status</Label>
            <Select value={status} onValueChange={(v) => setStatus(v as TaskStatus)}>
              <SelectTrigger id="status">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="not_started">Not Started</SelectItem>
                <SelectItem value="in_progress">In Progress</SelectItem>
                <SelectItem value="blocked">Blocked</SelectItem>
                <SelectItem value="done">Done</SelectItem>
              </SelectContent>
            </Select>
          </div>
          
          <div>
            <Label htmlFor="progress">
              Progress {hasSubtasks && '(auto-calculated)'}
            </Label>
            <Input
              id="progress"
              type="number"
              min="0"
              max="100"
              value={progress}
              onChange={(e) => setProgress(parseInt(e.target.value))}
              disabled={hasSubtasks}
            />
          </div>
        </div>
      </div>
      
      <Separator />
      
      <div>
        <h3 className="font-semibold mb-3">Subtasks ({task.subtasks.length})</h3>
        <div className="space-y-2 mb-3">
          {task.subtasks.map((subtask) => (
            <div key={subtask.id} className="flex items-center gap-2 p-2 border rounded">
              <Badge variant={subtask.status === 'done' ? 'default' : 'secondary'}>
                {subtask.status}
              </Badge>
              <span className="flex-1">{subtask.title}</span>
              <span className="text-sm text-muted-foreground">{subtask.progress}%</span>
            </div>
          ))}
        </div>
        
        <div className="flex gap-2">
          <Input
            placeholder="New subtask title"
            value={newSubtaskTitle}
            onChange={(e) => setNewSubtaskTitle(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleAddSubtask()}
          />
          <Button onClick={handleAddSubtask}>Add</Button>
        </div>
      </div>
      
      <Separator />
      
      <div>
        <h3 className="font-semibold mb-3">Overdue Reasons ({task.overdueReasons.length})</h3>
        <div className="space-y-2 mb-3">
          {task.overdueReasons.map((reason) => (
            <div key={reason.id} className="p-2 border rounded">
              <div className="flex items-center gap-2 mb-1">
                <Badge variant="outline">{reason.category}</Badge>
                <span className="text-xs text-muted-foreground">
                  {new Date(reason.createdAt).toLocaleDateString()}
                </span>
              </div>
              <p className="text-sm">{reason.reason}</p>
            </div>
          ))}
        </div>
        
        <div className="space-y-2">
          <Select value={newReasonCategory} onValueChange={(v) => setNewReasonCategory(v as OverdueCategory)}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="dependency">Dependency</SelectItem>
              <SelectItem value="scope_change">Scope Change</SelectItem>
              <SelectItem value="resource">Resource</SelectItem>
              <SelectItem value="blocked">Blocked</SelectItem>
              <SelectItem value="other">Other</SelectItem>
            </SelectContent>
          </Select>
          
          <div className="flex gap-2">
            <Textarea
              placeholder="Reason for being overdue..."
              value={newReasonText}
              onChange={(e) => setNewReasonText(e.target.value)}
              rows={2}
            />
            <Button onClick={handleAddReason}>Add</Button>
          </div>
        </div>
      </div>
      
      <Separator />
      
      <div className="flex justify-between">
        <Button variant="destructive" onClick={handleDelete}>
          Delete Task
        </Button>
        
        <div className="flex gap-2">
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={handleSave} disabled={saving}>
            {saving ? 'Saving...' : 'Save Changes'}
          </Button>
        </div>
      </div>
    </div>
  )
}