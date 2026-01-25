import { create } from 'zustand'
import type { PromptStep } from '@/types'

interface DeveloperState {
  steps: PromptStep[]
  currentStepIndex: number
  canNavigateBackward: boolean
  canNavigateForward: boolean
  setSteps: (steps: PromptStep[]) => void
  setCurrentStepIndex: (index: number) => void
  nextStep: () => void
  previousStep: () => void
}

export const useDeveloperStore = create<DeveloperState>((set, get) => ({
  steps: [],
  currentStepIndex: 0,
  canNavigateBackward: false,
  canNavigateForward: false,
  setSteps: (steps) =>
    set({
      steps,
      currentStepIndex: 0,
      canNavigateBackward: false,
      canNavigateForward: steps.length > 1,
    }),
  setCurrentStepIndex: (index) => {
    const steps = get().steps
    const clamped = Math.max(0, Math.min(index, steps.length - 1))
    set({
      currentStepIndex: clamped,
      canNavigateBackward: clamped > 0,
      canNavigateForward: clamped < steps.length - 1,
    })
  },
  nextStep: () => {
    const { currentStepIndex } = get()
    get().setCurrentStepIndex(currentStepIndex + 1)
  },
  previousStep: () => {
    const { currentStepIndex } = get()
    get().setCurrentStepIndex(currentStepIndex - 1)
  },
}))
