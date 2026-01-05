'use client'

import { useState } from 'react'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { createQuarter } from '@/app/actions/quarter'
import { toast } from 'sonner'


export function QuarterForm() {
  
  const [name, setName] = useState('')
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')
  const [saving, setSaving] = useState(false)
  
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!name || !startDate || !endDate) {
      toast.error("Validation Error", {
        description: "All fields are required",
        })
      return
    }
    
    if (new Date(endDate) < new Date(startDate)) {
      toast("Validation Error",{
        description: 'End date must be after start date',
       className: "text-red-600",
      })
      return
    }
    
    setSaving(true)
    try {
      await createQuarter({
        name,
        startDate: new Date(startDate),
        endDate: new Date(endDate),
      })
      
      setName('')
      setStartDate('')
      setEndDate('')
      
      toast(`${name} has been created successfully`);
    } catch (error) {
      toast("Failed to create quarter");
    } finally {
      setSaving(false)
    }
  }
  
  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <Label htmlFor="name">Quarter Name</Label>
        <Input
          id="name"
          placeholder="Q1 2025"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
      </div>
      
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
      
      <Button type="submit" className="w-full" disabled={saving}>
        {saving ? 'Creating...' : 'Create Quarter'}
      </Button>
    </form>
  )
}