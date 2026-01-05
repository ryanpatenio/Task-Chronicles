'use client'

import { TaskWithSubtasks } from '@/lib/types'
import { calculateDashboardMetrics } from '@/lib/task-utils'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { Badge } from '@/components/ui/badge'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'

interface DashboardProps {
  tasks: TaskWithSubtasks[]
  quarterName: string
}

export function Dashboard({ tasks, quarterName }: DashboardProps) {
  const metrics = calculateDashboardMetrics(tasks)
  
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold mb-4">{quarterName} Dashboard</h2>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Total Tasks
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{metrics.totalTasks}</div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Completed
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-green-600">
              {metrics.completedTasks}
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Overdue
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-orange-600">
              {metrics.overdueTasks}
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Blocked
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-red-600">
              {metrics.blockedTasks}
            </div>
          </CardContent>
        </Card>
      </div>
      
      <Card>
        <CardHeader>
          <CardTitle>Overall Completion</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">Progress</span>
              <span className="text-2xl font-bold">{metrics.completionPercentage}%</span>
            </div>
            <Progress value={metrics.completionPercentage} className="h-3" />
            <p className="text-sm text-muted-foreground">
              {metrics.completedTasks} of {metrics.totalTasks} tasks completed
            </p>
          </div>
        </CardContent>
      </Card>
      
      {metrics.overdueTaskDetails.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Overdue Tasks</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Task</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Days Overdue</TableHead>
                  <TableHead>Latest Reason</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {metrics.overdueTaskDetails.map((task) => (
                  <TableRow key={task.id}>
                    <TableCell className="font-medium">{task.title}</TableCell>
                    <TableCell>
                      <Badge variant={task.status === 'blocked' ? 'destructive' : 'secondary'}>
                        {task.status}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline">{task.daysOverdue} days</Badge>
                    </TableCell>
                    <TableCell className="max-w-xs truncate">
                      {task.latestReason || 'No reason provided'}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}
      
      <Card>
        <CardHeader>
          <CardTitle>Insights</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          {metrics.overdueTasks > 0 && (
            <p className="text-sm text-orange-600">
              ⚠️ You have {metrics.overdueTasks} overdue task{metrics.overdueTasks > 1 ? 's' : ''} requiring attention.
            </p>
          )}
          
          {metrics.blockedTasks > 0 && (
            <p className="text-sm text-red-600">
              🚫 {metrics.blockedTasks} task{metrics.blockedTasks > 1 ? 's are' : ' is'} currently blocked.
            </p>
          )}
          
          {metrics.completionPercentage === 100 && (
            <p className="text-sm text-green-600">
              ✅ Congratulations! All tasks for this quarter are complete.
            </p>
          )}
          
          {metrics.completionPercentage >= 75 && metrics.completionPercentage < 100 && (
            <p className="text-sm text-blue-600">
              📈 Great progress! Youre {metrics.completionPercentage}% complete.
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  )
}