import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { verifyWebhookSignature } from '@/lib/expo';

// Use service role for webhook handling
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

export async function POST(request: NextRequest) {
  try {
    const signature = request.headers.get('expo-signature');
    const body = await request.text();

    // Verify webhook signature
    const webhookSecret = process.env.EAS_WEBHOOK_SECRET;
    if (webhookSecret && signature) {
      const isValid = verifyWebhookSignature(body, signature, webhookSecret);
      if (!isValid) {
        return NextResponse.json({ error: 'Invalid signature' }, { status: 401 });
      }
    }

    const payload = JSON.parse(body);
    const { id: buildId, platform, status, artifacts, error: buildError } = payload;

    // Find our preview record
    const { data: preview } = await supabase
      .from('build_previews')
      .select('id, project_id')
      .eq('eas_build_id', buildId)
      .single();

    if (!preview) {
      console.log('Build not found in our system:', buildId);
      return NextResponse.json({ received: true });
    }

    // Update preview record
    const updates: Record<string, unknown> = {
      eas_build_status: status,
    };

    if (artifacts?.buildUrl) {
      updates.eas_build_url = artifacts.buildUrl;
    }

    if (status === 'finished') {
      // Build completed successfully
      const { data: project } = await supabase
        .from('projects')
        .select('client_id, title')
        .eq('id', preview.project_id)
        .single();

      if (project) {
        await supabase.from('notifications').insert({
          user_id: project.client_id,
          type: 'build_complete',
          title: `${platform.toUpperCase()} Build Complete`,
          message: `The ${platform} build for ${project.title} is ready for testing`,
          project_id: preview.project_id,
          metadata: { buildId, platform, downloadUrl: artifacts?.buildUrl },
        });
      }
    }

    if (status === 'errored') {
      updates.notes = buildError?.message || 'Build failed';

      const { data: project } = await supabase
        .from('projects')
        .select('developer_id, title')
        .eq('id', preview.project_id)
        .single();

      if (project) {
        await supabase.from('notifications').insert({
          user_id: project.developer_id,
          type: 'build_failed',
          title: `${platform.toUpperCase()} Build Failed`,
          message: buildError?.message || 'Build failed with an error',
          project_id: preview.project_id,
          metadata: { buildId, platform, error: buildError },
        });
      }
    }

    await supabase
      .from('build_previews')
      .update(updates)
      .eq('id', preview.id);

    return NextResponse.json({ received: true });

  } catch (error) {
    console.error('Webhook error:', error);
    return NextResponse.json(
      { error: 'Webhook processing failed' },
      { status: 500 }
    );
  }
}