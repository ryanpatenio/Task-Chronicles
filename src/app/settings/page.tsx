
import { QuarterForm } from '@/components/quarter-form'
import { QuarterList } from '@/components/quarter-list'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import Link from 'next/link'
import { getQuarters, initializeDefaultQuarters } from '../actions/quarter'

export default async function SettingsPage() {
  const quarters = await getQuarters()
  
  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <Link href="/" className="text-sm text-muted-foreground hover:underline">
            ← Back to Home
          </Link>
          <h1 className="text-3xl font-bold mt-2">Settings</h1>
          <p className="text-muted-foreground">Manage quarters and application settings</p>
        </div>
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Create Quarter</CardTitle>
            <CardDescription>
              Add a new quarter with custom date ranges
            </CardDescription>
          </CardHeader>
          <CardContent>
            <QuarterForm />
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
            <CardDescription>
              Initialize default quarters or export data
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <form action={initializeDefaultQuarters}>
              <Button type="submit" variant="outline" className="w-full">
                Initialize Default Quarters (Q1-Q4 2025)
              </Button>
            </form>
            
            <Button variant="outline" className="w-full" disabled>
              Export All Data (Coming Soon)
            </Button>
            
            <Button variant="outline" className="w-full" disabled>
              Import from Excel (Coming Soon)
            </Button>
          </CardContent>
        </Card>
      </div>
      
      <Card>
        <CardHeader>
          <CardTitle>Existing Quarters</CardTitle>
          <CardDescription>
            Manage your quarters and their date ranges
          </CardDescription>
        </CardHeader>
        <CardContent>
          <QuarterList quarters={quarters} />
        </CardContent>
      </Card>
    </div>
  )
}