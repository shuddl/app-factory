'use client'

import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Button } from '@/components/ui/button'
import { useIntakeStore } from '@/store/intakeStore'

export function IdeaCapture() {
  const { createNewProject, isLoading, error } = useIntakeStore()
  const [title, setTitle] = useState('')
  const [idea, setIdea] = useState('')

  const canSubmit = title.trim().length > 0 && idea.trim().length >= 50

  const handleSubmit = async () => {
    if (!canSubmit) return
    await createNewProject(title.trim(), idea.trim())
  }

  return (
    <Card className="max-w-2xl">
      <CardHeader>
        <CardTitle>Start Your Project</CardTitle>
        <CardDescription>
          Tell us about your idea and we&apos;ll turn it into a structured plan.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <label className="text-sm font-medium">Project Title</label>
          <Input
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="e.g., Fitness Habit Tracker"
          />
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium">Initial Idea</label>
          <Textarea
            value={idea}
            onChange={(event) => setIdea(event.target.value)}
            placeholder="Describe the problem, audience, and key outcomes..."
            className="min-h-[160px]"
          />
          <p className="text-xs text-muted-foreground">
            Minimum 50 characters.
          </p>
        </div>

        {error && <p className="text-sm text-red-600">{error}</p>}

        <Button onClick={handleSubmit} disabled={!canSubmit || isLoading}>
          {isLoading ? 'Creating...' : 'Start Intake'}
        </Button>
      </CardContent>
    </Card>
  )
}
