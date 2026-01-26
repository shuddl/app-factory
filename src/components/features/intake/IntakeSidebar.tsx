'use client'

import { useIntakeStore } from '@/store/intakeStore'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { Button } from '@/components/ui/button'
import { ExtractedFeatures } from './ExtractedFeatures'
import { ExtractedScreens } from './ExtractedScreens'
import { DesignPicker } from './DesignPicker'
import { FileText } from 'lucide-react'
import { cn } from '@/lib/utils'

interface IntakeSidebarProps {
  className?: string
}

export function IntakeSidebar({ className }: IntakeSidebarProps) {
  const { extractedData } = useIntakeStore()
  
  return (
    <div className={cn("w-80 border-l bg-muted/10 flex flex-col h-full", className)}>
      <div className="p-4 border-b">
        <h2 className="font-semibold flex items-center gap-2">
          <FileText className="h-4 w-4" />
          Project Scope
        </h2>
      </div>
      
      <div className="flex-1 overflow-y-auto p-4">
        <div className="space-y-6">
          {extractedData.appType && (
            <div>
              <h3 className="text-sm font-medium mb-2 text-muted-foreground">App Type</h3>
              <Badge variant="outline" className="text-base">
                {extractedData.appType}
              </Badge>
            </div>
          )}
          
          <Separator />
          
          <ExtractedFeatures />
          
          <Separator />
          
          <ExtractedScreens />
          
          <Separator />
          
          <DesignPicker />
        </div>
      </div>
      
      <div className="p-4 border-t bg-background">
         <Button className="w-full" variant="outline" disabled>
           View Full Specification
         </Button>
      </div>
    </div>
  )
}
