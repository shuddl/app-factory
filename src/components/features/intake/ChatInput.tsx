'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'

interface ChatInputProps {
  onSend: (message: string) => void
  disabled?: boolean
  isStreaming?: boolean
}

export function ChatInput({ onSend, disabled, isStreaming }: ChatInputProps) {
  const [value, setValue] = useState('')

  const handleSend = () => {
    if (!value.trim()) return
    onSend(value.trim())
    setValue('')
  }

  return (
    <div className="border-t bg-background p-4">
      <div className="flex gap-2">
        <Textarea
          value={value}
          onChange={(event) => setValue(event.target.value)}
          placeholder="Describe your idea or answer the question..."
          className="min-h-[80px]"
          disabled={disabled || isStreaming}
        />
        <Button onClick={handleSend} disabled={disabled || isStreaming}>
          {isStreaming ? 'Sending...' : 'Send'}
        </Button>
      </div>
    </div>
  )
}
