'use client'

import { useIntakeStore } from '@/store/intakeStore'
import { useStreamingChat } from '@/hooks/useStreamingChat'
import { ChatInput } from './ChatInput'
import { ChatMessage } from './ChatMessage'
import { IntakeProgress } from './IntakeProgress'
import { useToast } from '@/hooks/use-toast'

export function IntakeChat() {
  const {
    currentProject,
    messages,
    intakeStage,
    extractedData,
    isStreaming,
    sendMessage,
    appendStreamChunk,
    finalizeResponse,
    getProgressPercent,
  } = useIntakeStore()

  const { toast } = useToast()
  const { sendMessage: streamMessage } = useStreamingChat()

  const progress = getProgressPercent()

  const handleSend = async (content: string) => {
    if (!currentProject) return

    await sendMessage(content)

    await streamMessage(
      {
        projectId: currentProject.id,
        message: content,
        stage: intakeStage,
        extractedData,
      },
      {
        onToken: (token) => appendStreamChunk(token),
        onDone: (data) => {
          void finalizeResponse(data.fullResponse, data.extracted ?? {})
        },
        onError: (error) => {
          toast({
            title: 'Streaming Error',
            description: error,
            variant: 'destructive',
          })
        },
      }
    )
  }

  return (
    <div className="flex h-full flex-col gap-4">
      <IntakeProgress stage={intakeStage} percent={progress} />

      <div className="flex-1 space-y-4 overflow-y-auto rounded-lg border bg-background p-4">
        {messages.length === 0 ? (
          <div className="text-center text-sm text-muted-foreground">
            Ask the AI to help refine your idea.
          </div>
        ) : (
          messages.map((message) => (
            <ChatMessage
              key={message.id}
              message={message}
              isStreaming={isStreaming && message.role === 'assistant'}
            />
          ))
        )}
      </div>

      <ChatInput onSend={handleSend} disabled={!currentProject} isStreaming={isStreaming} />
    </div>
  )
}
