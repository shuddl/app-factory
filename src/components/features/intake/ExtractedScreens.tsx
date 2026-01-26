'use client'

import { useState } from 'react'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Plus, Smartphone, Trash2 } from 'lucide-react'
import type { Screen } from '@/types/intake'
import { useIntakeStore } from '@/store/intakeStore'

export function ExtractedScreens() {
  const { extractedData, updateExtractedData } = useIntakeStore()
  const { screens } = extractedData
  const [newScreenName, setNewScreenName] = useState('')

  const addScreen = () => {
    if (!newScreenName.trim()) return
    const newScreen: Screen = {
      id: crypto.randomUUID(),
      name: newScreenName,
      description: 'Added manually'
    }
    updateExtractedData({ screens: [...screens, newScreen] })
    setNewScreenName('')
  }

  const removeScreen = (id: string) => {
    updateExtractedData({ screens: screens.filter(s => s.id !== id) })
  }

  return (
    <div className="space-y-4">
      <h3 className="text-lg font-semibold">Proposed Screens</h3>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {screens.length === 0 && (
          <div className="col-span-full text-center text-sm text-muted-foreground p-4 border rounded-md border-dashed">
            No screens extracted yet.
          </div>
        )}
        {screens.map((screen) => (
          <Card key={screen.id} className="relative group">
            <CardHeader className="p-4 pb-2">
              <div className="flex items-center gap-2 font-medium">
                <Smartphone className="h-4 w-4 text-muted-foreground" />
                {screen.name}
              </div>
            </CardHeader>
            <CardContent className="p-4 pt-0">
              <p className="text-sm text-muted-foreground line-clamp-2">
                {screen.description || "No details available."}
              </p>
              <Button 
                variant="destructive" 
                size="icon" 
                className="absolute top-2 right-2 h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity"
                onClick={() => removeScreen(screen.id)}
              >
                <Trash2 className="h-3 w-3" />
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="flex gap-2">
        <Input 
          placeholder="Add a screen..." 
          value={newScreenName}
          onChange={(e) => setNewScreenName(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && addScreen()}
        />
        <Button onClick={addScreen}>
          <Plus className="h-4 w-4" />
        </Button>
      </div>
    </div>
  )
}
