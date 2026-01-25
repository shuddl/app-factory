import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { createClient } from '@/lib/supabase/server'
import { streamCompletion, type ClaudeMessage } from '@/lib/ai/claude'
import { buildIntakeSystemPrompt } from '@/lib/ai/prompts/intake-system'
import { extractAppType, extractFeatures, extractScreens } from '@/lib/ai/extraction'
import type { ExtractedData, IntakeStage } from '@/types/intake'

const IntakeRequestSchema = z.object({
  projectId: z.string().uuid(),
  message: z.string().min(1),
  stage: z.enum(['initial', 'questions', 'features', 'screens', 'design', 'review']).optional(),
  extractedData: z.record(z.unknown()).optional(),
})

export async function POST(request: NextRequest) {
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
    const { projectId, message, stage, extractedData } = IntakeRequestSchema.parse(body)

    const { data: history } = await supabase
      .from('messages')
      .select('*')
      .eq('project_id', projectId)
      .eq('type', 'intake')
      .order('created_at', { ascending: true })

    const messages: ClaudeMessage[] = (history ?? []).map((msg) => {
      const roleFromMetadata = (msg.metadata as Record<string, unknown> | null)?.role
      return {
        role: roleFromMetadata === 'assistant' ? 'assistant' : 'user',
        content: msg.content,
      }
    })

    messages.push({ role: 'user', content: message })

    const systemPrompt = buildIntakeSystemPrompt(
      (stage ?? 'questions') as IntakeStage,
      extractedData as Partial<ExtractedData> | undefined
    )

    const encoder = new TextEncoder()
    const stream = new TransformStream()
    const writer = stream.writable.getWriter()

    let fullResponse = ''

    ;(async () => {
      try {
        for await (const token of streamCompletion(messages, systemPrompt, {
          signal: request.signal,
        })) {
          fullResponse += token
          await writer.write(
            encoder.encode(`data: ${JSON.stringify({ token })}\n\n`)
          )
        }

        const extracted = {
          appType: extractAppType(fullResponse),
          features: extractFeatures(fullResponse),
          screens: extractScreens(fullResponse),
        }

        await supabase.from('messages').insert({
          project_id: projectId,
          user_id: user.id,
          type: 'intake',
          content: fullResponse,
          metadata: { role: 'assistant', extracted },
        })

        await writer.write(
          encoder.encode(`event: done\ndata: ${JSON.stringify({ fullResponse, extracted })}\n\n`)
        )
        await writer.close()
      } catch (error) {
        const message = error instanceof Error ? error.message : 'Streaming error'
        await writer.write(
          encoder.encode(`event: error\ndata: ${JSON.stringify({ error: message })}\n\n`)
        )
        await writer.close()
      }
    })()

    return new Response(stream.readable, {
      headers: {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache, no-transform',
        Connection: 'keep-alive',
      },
    })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to start intake chat'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
