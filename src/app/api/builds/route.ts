import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { triggerBuild } from '@/lib/expo';
import { z } from 'zod';

// POST - Trigger a new build
const TriggerBuildSchema = z.object({
  projectId: z.string().uuid(),
  platform: z.enum(['ios', 'android', 'all']),
  profile: z.enum(['development', 'preview', 'production']).default('preview'),
  message: z.string().optional(),
});

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();

    // Verify authentication
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Parse and validate request
    const body = await request.json();
    const { projectId, platform, profile, message } = TriggerBuildSchema.parse(body);

    // Verify user is project developer
    const { data: project, error: projectError } = await supabase
      .from('projects')
      .select('id, title, developer_id')
      .eq('id', projectId)
      .single();

    if (projectError || !project) {
      return NextResponse.json({ error: 'Project not found' }, { status: 404 });
    }

    if (project.developer_id !== user.id) {
      return NextResponse.json({ error: 'Not authorized' }, { status: 403 });
    }

    // Get project's Expo configuration
    const { data: infra } = await supabase
      .from('client_app_infrastructure')
      .select('expo_project_id, eas_project_id')
      .eq('project_id', projectId)
      .single();

    if (!infra?.eas_project_id) {
      return NextResponse.json(
        { error: 'EAS not configured for this project' },
        { status: 400 }
      );
    }

    // Trigger build(s)
    const buildResults = [];
    const platforms: ('ios' | 'android')[] = platform === 'all'
      ? ['ios', 'android']
      : [platform];

    for (const p of platforms) {
      const result = await triggerBuild({
        projectId: infra.eas_project_id,
        platform: p,
        profile,
        message: message || `Build for ${project.title}`,
      });

      // Record in build_previews
      await supabase.from('build_previews').insert({
        project_id: projectId,
        preview_type: profile === 'production' ? 'testflight' : 'expo_dev',
        platform: p,
        eas_build_id: result.buildId,
        eas_build_status: 'new',
        environment: profile,
        created_by: user.id,
      });

      buildResults.push({ platform: p, buildId: result.buildId });
    }

    // Notify client
    const { data: clientData } = await supabase
      .from('projects')
      .select('client_id, title')
      .eq('id', projectId)
      .single();

    if (clientData) {
      await supabase.from('notifications').insert({
        user_id: clientData.client_id,
        type: 'build_started',
        title: 'Build Started',
        message: `A new ${platform} build has been started for ${clientData.title}`,
        project_id: projectId,
        metadata: { builds: buildResults },
      });
    }

    return NextResponse.json({
      success: true,
      builds: buildResults
    });

  } catch (error) {
    console.error('Build trigger error:', error);
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.issues }, { status: 400 });
    }
    return NextResponse.json(
      { error: 'Failed to trigger build' },
      { status: 500 }
    );
  }
}

// GET - List builds for a project
export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient();

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const projectId = searchParams.get('projectId');

    if (!projectId) {
      return NextResponse.json({ error: 'projectId required' }, { status: 400 });
    }

    // Get builds from our database
    const { data: previews, error } = await supabase
      .from('build_previews')
      .select('*')
      .eq('project_id', projectId)
      .in('preview_type', ['expo_dev', 'testflight', 'play_internal'])
      .order('created_at', { ascending: false })
      .limit(20);

    if (error) throw error;

    return NextResponse.json({ builds: previews });

  } catch (error) {
    console.error('List builds error:', error);
    return NextResponse.json(
      { error: 'Failed to list builds' },
      { status: 500 }
    );
  }
}