import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { createClient } from '@/lib/supabase/server'
import { generateCompletion } from '@/lib/ai/claude'
import { buildSpecGenerationPrompt, specGenerationSystemPrompt } from '@/lib/ai/prompts/spec-generation'
import type { ExtractedData } from '@/types/intake'

const GenerateSpecSchema = z.object({
  summary: z.string().min(1),
  extractedData: z.record(z.unknown()),
})

const fallbackSpec = (summary: string) => ({
  prd: {
    overview: summary,
    features: [],
    user_stories: [],
    constraints: [],
  },
  tech_spec: {
    tech_stack: [],
    architecture: '',
    data_models: [],
    apis: [],
  },
  wireframes: {
    screens: [],
  },
  assets: {
    colors: [],
    fonts: [],
    icons: [],
    images: [],
  },
})

export async function POST(
  request: NextRequest,
  { params }: { params: { projectId: string } }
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

    const body = await request.json()
    const { summary, extractedData } = GenerateSpecSchema.parse(body)

    const { data: project, error: projectError } = await supabase
      .from('projects')
      .select('*')
      .eq('id', params.projectId)
      .single()

    if (projectError || !project) {
      return NextResponse.json({ error: 'Project not found' }, { status: 404 })
    }

    if (project.created_by !== user.id) {
      return NextResponse.json({ error: 'Not authorized' }, { status: 403 })
    }

    const { data: latestSpec } = await supabase
      .from('specs')
      .select('version')
      .eq('project_id', params.projectId)
      .order('version', { ascending: false })
      .limit(1)
      .maybeSingle()

    const prompt = buildSpecGenerationPrompt(summary, extractedData as ExtractedData)

    const result = await generateCompletion(
      [{ role: 'user', content: prompt }],
      specGenerationSystemPrompt,
      { maxTokens: 1800 }
    )

    let specPayload = fallbackSpec(summary)
    try {
      const parsed = JSON.parse(result)
      specPayload = {
        ...specPayload,
        ...parsed,
      }
    } catch {
      specPayload = fallbackSpec(result)
    }

    const version = (latestSpec?.version ?? 0) + 1

    const { data: spec, error: specError } = await supabase
      .from('specs')
      .insert({
        project_id: params.projectId,
        version,
        status: 'pending_approval',
        prd: specPayload.prd,
        tech_spec: specPayload.tech_spec,
        wireframes: specPayload.wireframes,
        assets: specPayload.assets,
        created_by: user.id,
      })
      .select('*')
      .single()

    if (specError || !spec) {
      return NextResponse.json({ error: specError?.message ?? 'Failed to save spec' }, { status: 400 })
    }

    await supabase
      .from('projects')
      .update({ status: 'spec_review', phase: 'spec_generation' })
      .eq('id', params.projectId)

    return NextResponse.json({ spec })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to generate spec'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
