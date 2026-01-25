'use client'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'

interface ValidationResultProps {
  status: 'passed' | 'failed' | 'pending'
  issues: string[]
  manualChecks: string[]
  onConfirmManual?: () => void
}

const statusColor: Record<ValidationResultProps['status'], string> = {
  passed: 'bg-green-100 text-green-800',
  failed: 'bg-red-100 text-red-800',
  pending: 'bg-yellow-100 text-yellow-800',
}

export function ValidationResult({ status, issues, manualChecks, onConfirmManual }: ValidationResultProps) {
  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle>Validation Result</CardTitle>
          <Badge className={statusColor[status]}>{status}</Badge>
        </div>
        <CardDescription>Automated checks against your step output.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {issues.length > 0 && (
          <div className="space-y-2">
            <p className="text-sm font-medium text-red-600">Issues</p>
            <ul className="list-disc pl-5 text-sm text-muted-foreground">
              {issues.map((issue) => (
                <li key={issue}>{issue}</li>
              ))}
            </ul>
          </div>
        )}

        {manualChecks.length > 0 && (
          <div className="space-y-2">
            <p className="text-sm font-medium">Manual Checks</p>
            <ul className="list-disc pl-5 text-sm text-muted-foreground">
              {manualChecks.map((check) => (
                <li key={check}>{check}</li>
              ))}
            </ul>
            {onConfirmManual && (
              <Button onClick={onConfirmManual} variant="outline">
                Confirm Manual Checks
              </Button>
            )}
          </div>
        )}

        {issues.length === 0 && manualChecks.length === 0 && (
          <p className="text-sm text-muted-foreground">All checks passed.</p>
        )}
      </CardContent>
    </Card>
  )
}