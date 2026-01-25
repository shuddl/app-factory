export const validationSystemPrompt = `You are a strict validation assistant.
Return a JSON object with keys: status (passed|failed|pending), issues (string[]), suggestions (string[]).
Only output valid JSON, no commentary.`

export function buildValidationPrompt(params: {
  prompt: string
  output: string
  rules?: unknown
}) {
  return `Prompt:\n${params.prompt}\n\nOutput:\n${params.output}\n\nRules:\n${JSON.stringify(params.rules ?? [], null, 2)}`
}
