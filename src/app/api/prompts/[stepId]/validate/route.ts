import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { validateOutput, type ValidationRule } from '@/lib/validation/step-validator'
import { runAIAssessment } from '@/lib/validation/ai-validator'

export async function POST(
  request: NextRequest,
  { params }: { params: { stepId: string } }
) {
  try {
    const supabase = await createClient()

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser()

    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { data: step, error: stepError } = await supabase
      .from('prompt_steps')
      .select('id, prompt_text, output, validation_rules, prompt_sequences (project_id)')
      .eq('id', params.stepId)
      .single()

    if (stepError || !step) {
      return NextResponse.json({ error: 'Step not found' }, { status: 404 })
    }

    const projectId = (step.prompt_sequences as { project_id?: string } | null)?.project_id
    if (projectId) {
      const { data: project } = await supabase
        .from('projects')
        .select('assigned_developer_id, created_by')
        .eq('id', projectId)
        .single()

      if (project && project.assigned_developer_id !== user.id) {
        return NextResponse.json({ error: 'Not authorized' }, { status: 403 })
      }
    }

    const output = step.output ?? ''
    const rules = Array.isArray(step.validation_rules)
      ? (step.validation_rules as ValidationRule[])
      : []

    const result = validateOutput(output, rules)

    const aiAssessment = await runAIAssessment({
      prompt: step.prompt_text,
      output,
      rules,
    })

    return NextResponse.json({ result, aiAssessment })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Validation failed'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
