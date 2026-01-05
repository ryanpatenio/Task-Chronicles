'use client'


import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { deleteQuarter } from '@/app/actions/quarter'
import { toast } from 'sonner'

interface Quarter {
  id: string
  name: string
  startDate: Date
  endDate: Date
  tasks: any[]
}

export function QuarterList({ quarters }: { quarters: Quarter[] }) {

  
  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`Are you sure you want to delete ${name}?`)) return
    
    try {
      await deleteQuarter(id)
      toast(`${name} has been removed`)
    } catch (error) {
      toast("Failed to delete quarter");
    }
  }
  
  if (quarters.length === 0) {
    return (
      <div className="text-center py-8 text-muted-foreground">
        No quarters created yet
      </div>
    )
  }
  
  return (
    <div className="space-y-3">
      {quarters.map((quarter) => (
        <div key={quarter.id} className="flex items-center justify-between p-4 border rounded-lg">
          <div>
            <div className="font-semibold">{quarter.name}</div>
            <div className="text-sm text-muted-foreground">
              {new Date(quarter.startDate).toLocaleDateString()} - {new Date(quarter.endDate).toLocaleDateString()}
            </div>
          </div>
          
          <div className="flex items-center gap-3">
            <Badge variant="outline">
              {quarter.tasks.length} tasks
            </Badge>
            <Button
              variant="destructive"
              size="sm"
              onClick={() => handleDelete(quarter.id, quarter.name)}
            >
              Delete
            </Button>
          </div>
        </div>
      ))}
    </div>
  )
}