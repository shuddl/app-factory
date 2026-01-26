'use client'

import { useIntakeStore } from '@/store/intakeStore'
import { useStreamingChat } from '@/hooks/useStreamingChat'
import { ChatInput } from './ChatInput'
import { ChatMessage } from './ChatMessage'
import { IntakeProgress } from './IntakeProgress'
import { IntakeSidebar } from './IntakeSidebar'
import { useToast } from '@/hooks/use-toast'
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet'
import { Button } from '@/components/ui/button'
import { PanelRight } from 'lucide-react'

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
    <div className="flex h-full gap-6">
      <div className="flex flex-1 flex-col gap-4 min-w-0">
        <div className="flex items-center gap-2">
          <div className="flex-1">
            <IntakeProgress stage={intakeStage} percent={progress} />
          </div>
          <div className="lg:hidden">
            <Sheet>
              <SheetTrigger asChild>
                <Button variant="outline" size="icon">
                  <PanelRight className="h-4 w-4" />
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="p-0 w-80 sm:w-80">
                <IntakeSidebar className="border-l-0 h-full w-full" />
              </SheetContent>
            </Sheet>
          </div>
        </div>

        <div className="flex-1 space-y-4 overflow-y-auto rounded-lg border bg-background p-4 shadow-sm">
          {messages.length === 0 ? (
            <div className="flex h-full items-center justify-center text-center text-sm text-muted-foreground">
              <div className="max-w-sm">
                <p className="mb-2 font-medium">Welcome to App Factory</p>
                <p>Describe your app idea to get started. I'll help you define the features, screens, and design.</p>
              </div>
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

      <IntakeSidebar className="hidden lg:flex" />
    </div>
  )
}
