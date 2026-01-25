import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function POST(
  _request: NextRequest,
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

    const { data: spec, error: specError } = await supabase
      .from('specs')
      .select('*')
      .eq('project_id', params.projectId)
      .order('version', { ascending: false })
      .limit(1)
      .maybeSingle()

    if (specError || !spec) {
      return NextResponse.json({ error: 'Spec not found' }, { status: 404 })
    }

    const { error: updateError } = await supabase
      .from('specs')
      .update({
        status: 'approved',
        approved_by: user.id,
        approved_at: new Date().toISOString(),
      })
      .eq('id', spec.id)

    if (updateError) {
      return NextResponse.json({ error: updateError.message }, { status: 400 })
    }

    await supabase
      .from('projects')
      .update({ status: 'spec_approved', phase: 'build_init' })
      .eq('id', params.projectId)

    return NextResponse.json({ success: true })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to approve spec'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
