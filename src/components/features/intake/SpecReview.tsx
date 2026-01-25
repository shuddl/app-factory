'use client'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import type { Spec } from '@/types'
import type { ExtractedData } from '@/types/intake'

interface SpecReviewProps {
  summary: string
  extractedData: ExtractedData
  spec?: Spec | null
  isGenerating?: boolean
  onGenerate: () => void
  onApprove: () => void
}

export function SpecReview({ summary, extractedData, spec, isGenerating, onGenerate, onApprove }: SpecReviewProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Specification Review</CardTitle>
        <CardDescription>Review the generated summary before approval.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="rounded-md border bg-muted/30 p-4 text-sm">
          {summary}
        </div>
        <pre className="rounded-md bg-muted p-4 text-xs text-muted-foreground">
          {JSON.stringify(extractedData, null, 2)}
        </pre>
        {spec ? (
          <div className="space-y-2">
            <p className="text-sm font-medium">Generated Spec</p>
            <pre className="rounded-md bg-muted p-4 text-xs text-muted-foreground">
              {JSON.stringify(
                {
                  prd: spec.prd,
                  tech_spec: spec.tech_spec,
                  wireframes: spec.wireframes,
                  assets: spec.assets,
                },
                null,
                2
              )}
            </pre>
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">
            Generate the full specification before approval.
          </p>
        )}
        <div className="flex flex-wrap gap-2">
          <Button onClick={onGenerate} disabled={isGenerating} variant="outline">
            {isGenerating ? 'Generating Spec...' : 'Generate Spec'}
          </Button>
          <Button onClick={onApprove} disabled={!spec}>
            Approve Specification
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
