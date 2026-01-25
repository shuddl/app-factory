import { generateCompletion } from '@/lib/ai/claude'
import { buildValidationPrompt, validationSystemPrompt } from '@/lib/ai/prompts/validation-prompt'

export interface AIAssessment {
  status: 'passed' | 'failed' | 'pending'
  issues: string[]
  suggestions: string[]
}

export async function runAIAssessment(params: {
  prompt: string
  output: string
  rules?: unknown
  timeoutMs?: number
}): Promise<AIAssessment> {
  const { prompt, output, rules, timeoutMs = 30000 } = params

  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), timeoutMs)

  try {
    const message = buildValidationPrompt({ prompt, output, rules })
    const response = await generateCompletion(
      [{ role: 'user', content: message }],
      validationSystemPrompt,
      { maxTokens: 600, temperature: 0.2, signal: controller.signal }
    )

    const parsed = JSON.parse(response)
    return {
      status: parsed.status ?? 'pending',
      issues: parsed.issues ?? [],
      suggestions: parsed.suggestions ?? [],
    }
  } catch {
    return {
      status: 'pending',
      issues: [],
      suggestions: [],
    }
  } finally {
    clearTimeout(timeout)
  }
}
