'use client'

import { Button } from '@/components/ui/button'

interface StepNavigationProps {
  canNavigateBackward: boolean
  canNavigateForward: boolean
  onPrevious: () => void
  onNext: () => void
}

export function StepNavigation({
  canNavigateBackward,
  canNavigateForward,
  onPrevious,
  onNext,
}: StepNavigationProps) {
  return (
    <div className="flex justify-between gap-2">
      <Button variant="outline" disabled={!canNavigateBackward} onClick={onPrevious}>
        Previous
      </Button>
      <Button disabled={!canNavigateForward} onClick={onNext}>
        Next
      </Button>
    </div>
  )
}
