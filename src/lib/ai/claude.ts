import { parseSSEChunk, extractClaudeTextDelta } from '@/lib/ai/streaming'

export interface ClaudeMessage {
  role: 'user' | 'assistant'
  content: string
}

export interface StreamOptions {
  model?: string
  maxTokens?: number
  temperature?: number
  signal?: AbortSignal
}

const ANTHROPIC_API_URL = 'https://api.anthropic.com/v1/messages'
const DEFAULT_MODEL = 'claude-3-5-sonnet-20241022'

export async function generateCompletion(
  messages: ClaudeMessage[],
  systemPrompt: string,
  options: StreamOptions = {}
) {
  const apiKey = process.env.ANTHROPIC_API_KEY
  if (!apiKey) {
    throw new Error('ANTHROPIC_API_KEY is not configured')
  }

  const response = await fetch(ANTHROPIC_API_URL, {
    method: 'POST',
    headers: {
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01',
      'content-type': 'application/json',
    },
    body: JSON.stringify({
      model: options.model ?? DEFAULT_MODEL,
      max_tokens: options.maxTokens ?? 1024,
      temperature: options.temperature ?? 0.4,
      system: systemPrompt,
      messages,
      stream: false,
    }),
  })

  if (!response.ok) {
    const errorText = await response.text()
    throw new Error(`Anthropic API error: ${errorText}`)
  }

  const data = await response.json()
  const contentBlocks = Array.isArray(data?.content) ? data.content : []
  const text = contentBlocks
    .map((block: { type?: string; text?: string }) => block?.text)
    .filter(Boolean)
    .join('\n')

  return text
}

export async function* streamCompletion(
  messages: ClaudeMessage[],
  systemPrompt: string,
  options: StreamOptions = {}
) {
  const apiKey = process.env.ANTHROPIC_API_KEY
  if (!apiKey) {
    throw new Error('ANTHROPIC_API_KEY is not configured')
  }

  const response = await fetch(ANTHROPIC_API_URL, {
    method: 'POST',
    headers: {
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01',
      'content-type': 'application/json',
    },
    body: JSON.stringify({
      model: options.model ?? DEFAULT_MODEL,
      max_tokens: options.maxTokens ?? 1024,
      temperature: options.temperature ?? 0.7,
      system: systemPrompt,
      messages,
      stream: true,
    }),
    signal: options.signal,
  })

  if (!response.ok) {
    const errorText = await response.text()
    throw new Error(`Anthropic API error: ${errorText}`)
  }

  if (!response.body) {
    throw new Error('Anthropic API response has no body')
  }

  const reader = response.body.getReader()
  const decoder = new TextDecoder()
  let buffer = ''

  while (true) {
    const { value, done } = await reader.read()
    if (done) break

    buffer += decoder.decode(value, { stream: true })
    const chunks = buffer.split('\n\n')
    buffer = chunks.pop() ?? ''

    for (const chunk of chunks) {
      const messages = parseSSEChunk(chunk)
      for (const message of messages) {
        if (message.event === 'error') {
          throw new Error('Anthropic streaming error')
        }

        const delta = extractClaudeTextDelta(message)
        if (delta) {
          yield delta
        }
      }
    }
  }
}
