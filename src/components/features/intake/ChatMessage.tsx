'use client'

import { cn } from '@/lib/utils'
import type { IntakeMessage } from '@/types/intake'

interface ChatMessageProps {
  message: IntakeMessage
  isStreaming?: boolean
}

export function ChatMessage({ message, isStreaming }: ChatMessageProps) {
  const isUser = message.role === 'user'

  return (
    <div className={cn('flex w-full', isUser ? 'justify-end' : 'justify-start')}>
      <div
        className={cn(
          'max-w-[80%] rounded-lg px-4 py-3 text-sm shadow-sm',
          isUser
            ? 'bg-primary text-primary-foreground'
            : 'bg-muted text-foreground',
          isStreaming && !isUser && 'animate-pulse'
        )}
      >
        {message.content}
      </div>
    </div>
  )
}
