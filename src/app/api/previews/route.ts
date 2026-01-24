import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { publishUpdate, generateUpdateQRCodeUrl, generateExpoGoLink } from '@/lib/expo';
import { z } from 'zod';

const CreatePreviewSchema = z.object({
  projectId: z.string().uuid(),
  message: z.string().optional(),
  branch: z.string().default('preview'),
});

// POST - Publish a new preview (EAS Update)
export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { projectId, message, branch } = CreatePreviewSchema.parse(body);

    // Verify developer access
    const { data: project } = await supabase
      .from('projects')
      .select('id, title, developer_id, client_id')
      .eq('id', projectId)
      .single();

    if (!project || project.developer_id !== user.id) {
      return NextResponse.json({ error: 'Not authorized' }, { status: 403 });
    }

    // Get Expo config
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

    // Get runtime version from app.json (or use default)
    const runtimeVersion = '1.0.0'; // In production, read from app.json

    // Publish update
    const updates = await publishUpdate({
      projectId: infra.eas_project_id,
      branch,
      message: message || `Preview for ${project.title}`,
      runtimeVersion,
    });

    // Create preview records for each platform
    const previews = [];
    for (const update of updates) {
      const qrCodeUrl = generateUpdateQRCodeUrl(update);
      const expoGoLink = generateExpoGoLink(update);

      const { data: preview } = await supabase
        .from('build_previews')
        .insert({
          project_id: projectId,
          preview_type: 'expo_publish',
          platform: update.platform,
          expo_update_id: update.id,
          expo_update_url: expoGoLink,
          expo_qr_code_url: qrCodeUrl,
          expo_channel: branch,
          expo_runtime_version: runtimeVersion,
          build_version: update.group,
          environment: 'preview',
          created_by: user.id,
          expires_at: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days
        })
        .select()
        .single();

      previews.push(preview);
    }

    // Notify client
    await supabase.from('notifications').insert({
      user_id: project.client_id,
      type: 'preview_ready',
      title: 'Preview Ready',
      message: `A new preview is available for ${project.title}. Scan the QR code to view.`,
      project_id: projectId,
      metadata: {
        previewIds: previews.map(p => p?.id),
        qrCodes: previews.map(p => p?.expo_qr_code_url),
      },
    });

    return NextResponse.json({
      success: true,
      previews,
    });

  } catch (error) {
    console.error('Create preview error:', error);
    return NextResponse.json(
      { error: 'Failed to create preview' },
      { status: 500 }
    );
  }
}

// GET - List previews for a project
export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient();

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const projectId = searchParams.get('projectId');
    const activeOnly = searchParams.get('active') === 'true';

    if (!projectId) {
      return NextResponse.json({ error: 'projectId required' }, { status: 400 });
    }

    let query = supabase
      .from('build_previews')
      .select('*')
      .eq('project_id', projectId)
      .order('created_at', { ascending: false });

    if (activeOnly) {
      query = query.or('expires_at.is.null,expires_at.gt.now()');
    }

    const { data: previews, error } = await query.limit(20);

    if (error) throw error;

    return NextResponse.json({ previews });

  } catch (error) {
    console.error('List previews error:', error);
    return NextResponse.json(
      { error: 'Failed to list previews' },
      { status: 500 }
    );
  }
}