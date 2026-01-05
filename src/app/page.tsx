
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { Badge } from '@/components/ui/badge'
import Link from 'next/link'
import { calculateDashboardMetrics } from '@/lib/task-utils'
import { getQuarters } from './actions/quarter'

export default async function HomePage() {
  const quarters = await getQuarters()
  
  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-bold">Project Planning Dashboard</h1>
          <p className="text-muted-foreground mt-2">
            Track your tasks and progress across quarters
          </p>
        </div>
        
        <div className="flex gap-2">
          <Link href="/tasks">
            <Button variant="outline">All Tasks</Button>
          </Link>
          <Link href="/settings">
            <Button>Settings</Button>
          </Link>
        </div>
      </div>
      
      {quarters.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <h2 className="text-xl font-semibold mb-2">No Quarters Found</h2>
            <p className="text-muted-foreground mb-4">
              Get started by creating your first quarter
            </p>
            <Link href="/settings">
              <Button>Create Quarter</Button>
            </Link>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {quarters.map((quarter) => {
            const metrics = calculateDashboardMetrics(quarter.tasks)
            const isActive = new Date() >= new Date(quarter.startDate) && 
                           new Date() <= new Date(quarter.endDate)
            
            return (
              <Link key={quarter.id} href={`/quarter/${quarter.id}`}>
                <Card className="hover:shadow-lg transition-shadow cursor-pointer h-full">
                  <CardHeader>
                    <div className="flex items-center justify-between mb-2">
                      <CardTitle>{quarter.name}</CardTitle>
                      {isActive && (
                        <Badge variant="default">Active</Badge>
                      )}
                    </div>
                    <CardDescription>
                      {new Date(quarter.startDate).toLocaleDateString()} - {new Date(quarter.endDate).toLocaleDateString()}
                    </CardDescription>
                  </CardHeader>
                  
                  <CardContent className="space-y-4">
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm font-medium">Completion</span>
                        <span className="text-lg font-bold">{metrics.completionPercentage}%</span>
                      </div>
                      <Progress value={metrics.completionPercentage} className="h-2" />
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <div className="text-muted-foreground">Total Tasks</div>
                        <div className="text-2xl font-bold">{metrics.totalTasks}</div>
                      </div>
                      
                      <div>
                        <div className="text-muted-foreground">Completed</div>
                        <div className="text-2xl font-bold text-green-600">
                          {metrics.completedTasks}
                        </div>
                      </div>
                      
                      <div>
                        <div className="text-muted-foreground">Overdue</div>
                        <div className="text-2xl font-bold text-orange-600">
                          {metrics.overdueTasks}
                        </div>
                      </div>
                      
                      <div>
                        <div className="text-muted-foreground">Blocked</div>
                        <div className="text-2xl font-bold text-red-600">
                          {metrics.blockedTasks}
                        </div>
                      </div>
                    </div>
                    
                    {metrics.overdueTasks > 0 && (
                      <Badge variant="outline" className="w-full justify-center">
                        ⚠️ {metrics.overdueTasks} overdue task{metrics.overdueTasks > 1 ? 's' : ''}
                      </Badge>
                    )}
                  </CardContent>
                </Card>
              </Link>
            )
          })}
        </div>
      )}
    </div>
  )
}