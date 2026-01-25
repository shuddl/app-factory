'use client'

import type { IntakeStage } from '@/types/intake'

const stageLabels: Record<IntakeStage, string> = {
  initial: 'Initial Idea',
  questions: 'Questions',
  features: 'Features',
  screens: 'Screens',
  design: 'Design',
  review: 'Review',
}

interface IntakeProgressProps {
  stage: IntakeStage
  percent: number
}

export function IntakeProgress({ stage, percent }: IntakeProgressProps) {
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between text-sm">
        <span className="font-medium">{stageLabels[stage]}</span>
        <span className="text-muted-foreground">{percent}%</span>
      </div>
      <div className="h-2 w-full rounded-full bg-muted">
        <div
          className="h-2 rounded-full bg-primary transition-all"
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  )
}
