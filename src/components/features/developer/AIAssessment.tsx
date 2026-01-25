'use client'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'

interface AIAssessmentProps {
  status: 'passed' | 'failed' | 'pending'
  issues: string[]
  suggestions: string[]
}

const statusColor: Record<AIAssessmentProps['status'], string> = {
  passed: 'bg-green-100 text-green-800',
  failed: 'bg-red-100 text-red-800',
  pending: 'bg-yellow-100 text-yellow-800',
}

export function AIAssessment({ status, issues, suggestions }: AIAssessmentProps) {
  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle>AI Assessment</CardTitle>
          <Badge className={statusColor[status]}>{status}</Badge>
        </div>
        <CardDescription>Advisory AI validation feedback.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {issues.length > 0 && (
          <div className="space-y-2">
            <p className="text-sm font-medium text-red-600">Potential Issues</p>
            <ul className="list-disc pl-5 text-sm text-muted-foreground">
              {issues.map((issue) => (
                <li key={issue}>{issue}</li>
              ))}
            </ul>
          </div>
        )}

        {suggestions.length > 0 && (
          <div className="space-y-2">
            <p className="text-sm font-medium">Suggestions</p>
            <ul className="list-disc pl-5 text-sm text-muted-foreground">
              {suggestions.map((suggestion) => (
                <li key={suggestion}>{suggestion}</li>
              ))}
            </ul>
          </div>
        )}

        {issues.length === 0 && suggestions.length === 0 && (
          <p className="text-sm text-muted-foreground">No additional findings.</p>
        )}
      </CardContent>
    </Card>
  )
}
