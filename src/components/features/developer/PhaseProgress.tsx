'use client'

import { Badge } from '@/components/ui/badge'

interface PhaseProgressProps {
  phases: Array<{ key: string; label: string; completed: boolean }>
  onSelectPhase?: (phase: string) => void
}

export function PhaseProgress({ phases, onSelectPhase }: PhaseProgressProps) {
  return (
    <div className="flex flex-wrap gap-2">
      {phases.map((phase) => (
        <Badge
          key={phase.key}
          variant={phase.completed ? 'default' : 'outline'}
          className={onSelectPhase ? 'cursor-pointer' : undefined}
          onClick={() => onSelectPhase?.(phase.key)}
        >
          {phase.label}
        </Badge>
      ))}
    </div>
  )
}
