import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { getBuild } from '@/lib/expo';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ buildId: string }> }
) {
  try {
    const { buildId } = await params;
    const supabase = await createClient();

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Get from our database first
    const { data: preview } = await supabase
      .from('build_previews')
      .select('*, projects!inner(client_id, developer_id)')
      .eq('eas_build_id', buildId)
      .single();

    if (!preview) {
      return NextResponse.json({ error: 'Build not found' }, { status: 404 });
    }

    // Verify access
    const project = preview.projects;
    if (project.client_id !== user.id && project.developer_id !== user.id) {
      return NextResponse.json({ error: 'Not authorized' }, { status: 403 });
    }

    // Get fresh status from EAS
    const easBuild = await getBuild(buildId);

    // Update our record if status changed
    if (easBuild.status !== preview.eas_build_status) {
      await supabase
        .from('build_previews')
        .update({
          eas_build_status: easBuild.status,
          eas_build_url: easBuild.artifacts?.buildUrl,
          eas_build_logs_url: easBuild.logsUrl,
          build_version: easBuild.appVersion,
          build_number: easBuild.buildNumber,
        })
        .eq('id', preview.id);
    }

    return NextResponse.json({
      preview: {
        ...preview,
        eas_build_status: easBuild.status,
        eas_build_url: easBuild.artifacts?.buildUrl,
      },
      easBuild,
    });

  } catch (error) {
    console.error('Get build error:', error);
    return NextResponse.json(
      { error: 'Failed to get build details' },
      { status: 500 }
    );
  }
}