import type { Feature, Screen } from '@/types/intake'

export interface ParsedSpec {
  appType: string | null
  features: Feature[]
  screens: Screen[]
}

export function extractAppType(response: string): string | null {
  const match = response.match(/app\s*type\s*[:\-]\s*(.+)/i)
  return match ? match[1].trim() : null
}

export function extractFeatures(response: string): Feature[] {
  const features: Feature[] = []
  const sectionMatch = response.split(/\n+/).filter((line) => /feature/i.test(line))

  for (const line of sectionMatch) {
    const bulletMatch = line.match(/[-*]\s+(.+)/)
    if (bulletMatch) {
      features.push({
        id: crypto.randomUUID(),
        name: bulletMatch[1].trim(),
      })
    }
  }

  return features
}

export function extractScreens(response: string): Screen[] {
  const screens: Screen[] = []
  const lines = response.split(/\n+/)

  for (const line of lines) {
    if (/screen/i.test(line)) {
      const bulletMatch = line.match(/[-*]\s+(.+)/)
      if (bulletMatch) {
        screens.push({
          id: crypto.randomUUID(),
          name: bulletMatch[1].trim(),
        })
      }
    }
  }

  return screens
}

export function parseSpecification(response: string): ParsedSpec {
  return {
    appType: extractAppType(response),
    features: extractFeatures(response),
    screens: extractScreens(response),
  }
}
