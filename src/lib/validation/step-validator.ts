import { matchPattern } from '@/lib/validation/pattern-matcher'

export type ValidationRule =
  | { type: 'contains'; value: string; message?: string }
  | { type: 'regex'; value: string; message?: string }
  | { type: 'pattern'; value: string; message?: string }
  | { type: 'manual'; description: string }

export interface ValidationOutcome {
  status: 'passed' | 'failed' | 'pending'
  issues: string[]
  manualChecks: string[]
}

export function validateOutput(
  output: string,
  rules: ValidationRule[]
): ValidationOutcome {
  const issues: string[] = []
  const manualChecks: string[] = []

  for (const rule of rules) {
    switch (rule.type) {
      case 'contains': {
        if (!output.includes(rule.value)) {
          issues.push(rule.message ?? `Missing required content: ${rule.value}`)
        }
        break
      }
      case 'regex': {
        try {
          const regex = new RegExp(rule.value, 'm')
          if (!regex.test(output)) {
            issues.push(rule.message ?? `Regex not matched: ${rule.value}`)
          }
        } catch {
          issues.push(`Invalid regex: ${rule.value}`)
        }
        break
      }
      case 'pattern': {
        const matches = output
          .split('\n')
          .some((line) => matchPattern(line.trim(), rule.value))
        if (!matches) {
          issues.push(rule.message ?? `Pattern not matched: ${rule.value}`)
        }
        break
      }
      case 'manual': {
        manualChecks.push(rule.description)
        break
      }
      default: {
        issues.push('Unknown validation rule')
      }
    }
  }

  if (issues.length > 0) {
    return { status: 'failed', issues, manualChecks }
  }

  if (manualChecks.length > 0) {
    return { status: 'pending', issues, manualChecks }
  }

  return { status: 'passed', issues, manualChecks }
}
