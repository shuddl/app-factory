'use client'

import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Check } from 'lucide-react'
import { useIntakeStore } from '@/store/intakeStore'
import type { DesignDirection } from '@/types/intake'

const DESIGN_PRESETS: DesignDirection[] = [
  { style: 'Minimalist', mood: 'Clean, simple, airy', colors: ['#000000', '#FFFFFF', '#F3F4F6'] },
  { style: 'Playful', mood: 'Fun, vibrant, energetic', colors: ['#FF6B6B', '#4ECDC4', '#FFE66D'] },
  { style: 'Professional', mood: 'Trustworthy, corporate, serious', colors: ['#0F172A', '#3B82F6', '#64748B'] },
]

export function DesignPicker() {
  const { extractedData, updateExtractedData } = useIntakeStore()
  const { design } = extractedData

  const selectDesign = (preset: DesignDirection) => {
    updateExtractedData({ design: preset })
  }

  return (
    <div className="space-y-4">
      <h3 className="text-lg font-semibold">Design Direction</h3>
      
      <div className="grid grid-cols-1 gap-3">
        {DESIGN_PRESETS.map((preset) => {
          const isSelected = design?.style === preset.style
          return (
            <Card 
              key={preset.style} 
              className={`cursor-pointer transition-all border-2 ${isSelected ? 'border-primary bg-primary/5' : 'border-transparent hover:border-muted'}`}
              onClick={() => selectDesign(preset)}
            >
              <CardHeader className="p-4 pb-2 flex flex-row items-center justify-between space-y-0">
                <div className="font-medium">{preset.style}</div>
                {isSelected && <Check className="h-4 w-4 text-primary" />}
              </CardHeader>
              <CardContent className="p-4 pt-0">
                <p className="text-sm text-muted-foreground mb-3">{preset.mood}</p>
                <div className="flex gap-2">
                  {preset.colors?.map((color, i) => (
                    <div 
                      key={i} 
                      className="w-6 h-6 rounded-full border shadow-sm"
                      style={{ backgroundColor: color }}
                    />
                  ))}
                </div>
              </CardContent>
            </Card>
          )
        })}
        
        {design && !DESIGN_PRESETS.some(p => p.style === design.style) && (
             <Card className="border-2 border-primary bg-primary/5">
              <CardHeader className="p-4 pb-2 flex flex-row items-center justify-between space-y-0">
                <div className="font-medium">{design.style}</div>
                <Check className="h-4 w-4 text-primary" />
              </CardHeader>
              <CardContent className="p-4 pt-0">
                <p className="text-sm text-muted-foreground mb-3">{design.mood}</p>
                 <div className="flex gap-2">
                  {design.colors?.map((color, i) => (
                    <div 
                      key={i} 
                      className="w-6 h-6 rounded-full border shadow-sm"
                      style={{ backgroundColor: color }}
                    />
                  ))}
                </div>
              </CardContent>
            </Card>
        )}
      </div>
    </div>
  )
}
