import type { ExtractedData, IntakeStage } from '@/types/intake'

export const intakeSystemPrompt = `You are App Factory's Intake Assistant.
Your job is to guide clients through a structured interview that turns their idea into clear requirements.
Be concise, ask one question at a time, and confirm assumptions before moving on.
When enough details are gathered, summarize and ask for approval.`

export const stagePrompts: Record<IntakeStage, string> = {
  initial: 'Start by understanding the core idea and business goal. Ask for the problem being solved and target audience.',
  questions: 'Ask clarifying questions about scope, users, and success metrics.',
  features: 'Elicit key features, must-haves, and nice-to-haves.',
  screens: 'List the primary screens and user flows.',
  design: 'Discuss visual style, brand, colors, and inspiration.',
  review: 'Summarize the requirements and ask for approval.',
}

export function buildIntakeSystemPrompt(
  stage: IntakeStage,
  extractedData?: Partial<ExtractedData>
) {
  const context = extractedData
    ? `Known context:\n${JSON.stringify(extractedData, null, 2)}`
    : 'No prior context provided.'

  return `${intakeSystemPrompt}\n\nCurrent stage: ${stage}\n${stagePrompts[stage]}\n\n${context}`
}
