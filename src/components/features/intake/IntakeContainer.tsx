'use client'

import { useEffect } from 'react'
import { useIntakeStore } from '@/store/intakeStore'
import { IdeaCapture } from './IdeaCapture'
import { IntakeChat } from './IntakeChat'
import { SpecReview } from './SpecReview'

interface IntakeContainerProps {
  projectId?: string
}

export function IntakeContainer({ projectId }: IntakeContainerProps) {
  const {
    currentProject,
    currentSpec,
    messages,
    intakeStage,
    extractedData,
    initializeIntake,
    generateSpec,
    isGeneratingSpec,
    approveSpec,
  } = useIntakeStore()

  useEffect(() => {
    if (projectId) {
      void initializeIntake(projectId)
    }
  }, [projectId, initializeIntake])

  if (!currentProject) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center">
        <IdeaCapture />
      </div>
    )
  }

  if (intakeStage === 'review') {
    const lastAssistant = [...messages]
      .reverse()
      .find((msg) => msg.role === 'assistant')
    const summary = lastAssistant?.content ?? 'Review the captured requirements.'

    return (
      <SpecReview
        summary={summary}
        extractedData={extractedData}
        spec={currentSpec}
        isGenerating={isGeneratingSpec}
        onGenerate={() => void generateSpec(summary)}
        onApprove={() => void approveSpec()}
      />
    )
  }

  return <IntakeChat />
}
