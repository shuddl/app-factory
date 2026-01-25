import type { ExtractedData } from '@/types/intake'

export const specGenerationSystemPrompt = `You are App Factory's specification generator.
Generate a JSON specification with keys: prd, tech_spec, wireframes, assets.
Return ONLY valid JSON, no commentary or markdown.`

export function buildSpecGenerationPrompt(
  summary: string,
  extractedData: ExtractedData
) {
  return `Summary:\n${summary}\n\nExtracted Data:\n${JSON.stringify(extractedData, null, 2)}\n\nReturn a JSON object with the following structure:\n{
  "prd": {
    "overview": string,
    "features": [{ "id": string, "name": string, "description": string, "acceptance_criteria": string[] }],
    "user_stories": string[],
    "constraints": string[]
  },
  "tech_spec": {
    "tech_stack": string[],
    "architecture": string,
    "data_models": [{ "name": string, "fields": [{ "name": string, "type": string, "required": boolean, "description": string }] }],
    "apis": [{ "endpoint": string, "method": string, "description": string }]
  },
  "wireframes": {
    "screens": [{ "id": string, "name": string, "description": string, "navigation": string[], "components": string[] }]
  },
  "assets": {
    "colors": [{ "name": string, "hex": string, "usage": string }],
    "fonts": [{ "name": string, "weight": string, "usage": string }],
    "icons": string[],
    "images": string[]
  }
}`
}
