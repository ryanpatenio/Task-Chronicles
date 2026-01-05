
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import Link from 'next/link'
import { getAllTasks } from '../actions/task'

export default async function TasksPage() {
  const tasks = await getAllTasks()
  
  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <Link href="/" className="text-sm text-muted-foreground hover:underline">
            ← Back to Home
          </Link>
          <h1 className="text-3xl font-bold mt-2">All Tasks</h1>
          <p className="text-muted-foreground">View all tasks across all quarters</p>
        </div>
        
        <Link href="/settings">
          <Button>Settings</Button>
        </Link>
      </div>
      
      <Card>
        <CardHeader>
          <CardTitle>Tasks Overview</CardTitle>
        </CardHeader>
        <CardContent>
          {tasks.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              No tasks created yet
            </div>
          ) : (
            <div className="space-y-3">
              {tasks.map((task) => (
                <div key={task.id} className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex-1">
                    <div className="font-semibold">{task.title}</div>
                    <div className="text-sm text-muted-foreground">
                      {task.startDate.toLocaleDateString()} - {task.endDate.toLocaleDateString()}
                    </div>
                    {task.quarter && (
                      <Badge variant="outline" className="mt-1">
                        {task.quarter.name}
                      </Badge>
                    )}
                  </div>
                  
                  <div className="flex items-center gap-3">
                    <Badge variant={task.status === 'done' ? 'default' : 'secondary'}>
                      {task.status}
                    </Badge>
                    <div className="text-sm font-medium">{task.progress}%</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}