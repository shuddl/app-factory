import { useCallback, useRef, useState } from 'react'
import { parseSSEMessage } from '@/lib/utils/sse'

interface StreamingChatPayload {
  projectId: string
  message: string
  stage?: string
  extractedData?: Record<string, unknown>
}

interface StreamingChatHandlers {
  onToken?: (token: string) => void
  onDone?: (data: { fullResponse: string; extracted?: Record<string, unknown> }) => void
  onError?: (error: string) => void
}

export function useStreamingChat() {
  const [isStreaming, setIsStreaming] = useState(false)
  const abortRef = useRef<AbortController | null>(null)

  const stop = useCallback(() => {
    abortRef.current?.abort()
  }, [])

  const sendMessage = useCallback(
    async (payload: StreamingChatPayload, handlers: StreamingChatHandlers = {}) => {
      const controller = new AbortController()
      abortRef.current = controller
      setIsStreaming(true)

      try {
        const response = await fetch('/api/chat/intake', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
          signal: controller.signal,
        })

        if (!response.ok || !response.body) {
          const errorText = await response.text()
          throw new Error(errorText || 'Streaming request failed')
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

          for (const raw of chunks) {
            const message = parseSSEMessage(raw)

            if (message.event === 'done') {
              handlers.onDone?.(message.data as { fullResponse: string; extracted?: Record<string, unknown> })
              continue
            }

            if (message.event === 'error') {
              handlers.onError?.((message.data as { error?: string })?.error ?? 'Streaming error')
              continue
            }

            const token = (message.data as { token?: string })?.token
            if (token) {
              handlers.onToken?.(token)
            }
          }
        }
      } catch (error) {
        const message = error instanceof Error ? error.message : 'Streaming error'
        handlers.onError?.(message)
      } finally {
        setIsStreaming(false)
      }
    },
    []
  )

  return { sendMessage, stop, isStreaming }
}
