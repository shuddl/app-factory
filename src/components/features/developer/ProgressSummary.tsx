'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

interface ProgressSummaryProps {
  percent: number
  completed: number
  total: number
}

export function ProgressSummary({ percent, completed, total }: ProgressSummaryProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Progress Summary</CardTitle>
      </CardHeader>
      <CardContent className="space-y-2">
        <div className="flex items-center justify-between text-sm">
          <span>Completed Steps</span>
          <span>{completed} / {total}</span>
        </div>
        <div className="h-2 w-full rounded-full bg-muted">
          <div
            className="h-2 rounded-full bg-primary transition-all"
            style={{ width: `${percent}%` }}
          />
        </div>
        <p className="text-xs text-muted-foreground">{percent}% complete</p>
      </CardContent>
    </Card>
  )
}
