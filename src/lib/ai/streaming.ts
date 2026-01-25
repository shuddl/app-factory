import { parseSSEMessage, type SSEMessage } from '@/lib/utils/sse'

export interface ParsedChunk {
  event: string
  data: unknown
}

export function parseSSEChunk(chunk: string): ParsedChunk[] {
  return chunk
    .split('\n\n')
    .map((raw) => raw.trim())
    .filter(Boolean)
    .map((raw) => parseSSEMessage(raw))
}

export function extractClaudeTextDelta(message: SSEMessage): string | null {
  if (message.event !== 'content_block_delta') return null

  const data = message.data as {
    delta?: { text?: string }
  } | null

  return data?.delta?.text ?? null
}
