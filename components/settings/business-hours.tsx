"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Clock, Loader2 } from "lucide-react"
import type { BusinessHours } from "@/lib/settings"

interface BusinessHoursProps {
  hours: BusinessHours[]
  onSave: (hours: BusinessHours[]) => void
}

export function BusinessHoursForm({ hours, onSave }: BusinessHoursProps) {
  const [formData, setFormData] = useState<BusinessHours[]>(hours)
  const [isLoading, setIsLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    try {
      const response = await fetch("/api/settings/business-hours", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      })

      if (response.ok) {
        const updatedHours = await response.json()
        onSave(updatedHours)
      }
    } catch (error) {
      console.error("Error updating business hours:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const updateDay = (index: number, updates: Partial<BusinessHours>) => {
    const newHours = [...formData]
    newHours[index] = { ...newHours[index], ...updates }
    setFormData(newHours)
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Clock className="h-5 w-5" />
          Business Hours
        </CardTitle>
        <CardDescription>Set your store operating hours for each day of the week</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          {formData.map((day, index) => (
            <div key={day.day} className="flex items-center gap-4 p-4 border rounded-lg">
              <div className="w-24">
                <Label className="font-medium">{day.day}</Label>
              </div>

              <div className="flex items-center gap-2">
                <Switch checked={day.isOpen} onCheckedChange={(checked) => updateDay(index, { isOpen: checked })} />
                <Label className="text-sm">Open</Label>
              </div>

              {day.isOpen && (
                <>
                  <div className="flex items-center gap-2">
                    <Label className="text-sm">From:</Label>
                    <Input
                      type="time"
                      value={day.openTime}
                      onChange={(e) => updateDay(index, { openTime: e.target.value })}
                      className="w-32"
                    />
                  </div>

                  <div className="flex items-center gap-2">
                    <Label className="text-sm">To:</Label>
                    <Input
                      type="time"
                      value={day.closeTime}
                      onChange={(e) => updateDay(index, { closeTime: e.target.value })}
                      className="w-32"
                    />
                  </div>
                </>
              )}

              {!day.isOpen && <span className="text-sm text-muted-foreground ml-4">Closed</span>}
            </div>
          ))}

          <Button type="submit" disabled={isLoading} className="gap-2">
            {isLoading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Saving...
              </>
            ) : (
              "Save Business Hours"
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}
