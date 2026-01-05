
import { GanttChart } from '@/components/gantt-chart'
import { Dashboard } from '@/components/dashboard'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { getQuarterById } from '@/app/actions/quarter'

export default async function QuarterPage({ params }: { params: { id: string } }) {
  const quarter = await getQuarterById(params.id)
  
  if (!quarter) {
    notFound()
  }
  
  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <Link href="/" className="text-sm text-muted-foreground hover:underline">
            ← Back to Quarters
          </Link>
          <h1 className="text-3xl font-bold mt-2">{quarter.name}</h1>
          <p className="text-muted-foreground">
            {quarter.startDate.toLocaleDateString()} - {quarter.endDate.toLocaleDateString()}
          </p>
        </div>
        
        <div className="flex gap-2">
          <Link href="/settings">
            <Button variant="outline">Settings</Button>
          </Link>
        </div>
      </div>
      
      <Tabs defaultValue="gantt" className="w-full">
        <TabsList>
          <TabsTrigger value="gantt">Gantt Chart</TabsTrigger>
          <TabsTrigger value="dashboard">Dashboard</TabsTrigger>
        </TabsList>
        
        <TabsContent value="gantt" className="space-y-4">
          <GanttChart
            tasks={quarter.tasks}
            startDate={quarter.startDate}
            endDate={quarter.endDate}
            viewMode="month"
          />
        </TabsContent>
        
        <TabsContent value="dashboard">
          <Dashboard tasks={quarter.tasks} quarterName={quarter.name} />
        </TabsContent>
      </Tabs>
    </div>
  )
}