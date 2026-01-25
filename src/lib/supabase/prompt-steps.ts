import { createClient } from '@/lib/supabase/client'
import type { PromptStep } from '@/types'

export async function fetchPromptSteps(sequenceId: string): Promise<PromptStep[]> {
  const supabase = createClient()
  const { data, error } = await supabase
    .from('prompt_steps')
    .select('*')
    .eq('sequence_id', sequenceId)
    .order('step_number', { ascending: true })

  if (error) {
    throw new Error(error.message)
  }

  return data ?? []
}

export async function calculateSequenceProgress(sequenceId: string) {
  const steps = await fetchPromptSteps(sequenceId)
  const completed = steps.filter((step) => step.status === 'completed').length
  const total = steps.length
  const percent = total === 0 ? 0 : Math.round((completed / total) * 100)

  return {
    percent,
    completed,
    total,
  }
}
