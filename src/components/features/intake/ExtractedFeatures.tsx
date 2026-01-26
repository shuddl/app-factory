'use client'

import { useState } from 'react'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Checkbox } from '@/components/ui/checkbox'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Plus, ChevronDown, ChevronUp, Trash2 } from 'lucide-react'
import type { Feature } from '@/types/intake'
import { useIntakeStore } from '@/store/intakeStore'

export function ExtractedFeatures() {
  const { extractedData, updateExtractedData } = useIntakeStore()
  const { features } = extractedData
  const [expandedId, setExpandedId] = useState<string | null>(null)
  const [newFeatureName, setNewFeatureName] = useState('')

  const toggleExpand = (id: string) => {
    setExpandedId(expandedId === id ? null : id)
  }

  const handlePriorityColor = (priority?: string) => {
    switch (priority) {
      case 'must': return 'default'
      case 'should': return 'secondary'
      case 'could': return 'outline'
      case 'wont': return 'destructive'
      default: return 'secondary'
    }
  }

  const addFeature = () => {
    if (!newFeatureName.trim()) return
    const newFeature: Feature = {
      id: crypto.randomUUID(),
      name: newFeatureName,
      priority: 'should'
    }
    updateExtractedData({ features: [...features, newFeature] })
    setNewFeatureName('')
  }

  const removeFeature = (id: string) => {
    updateExtractedData({ features: features.filter(f => f.id !== id) })
  }

  const toggleFeatureStatus = (feature: Feature) => {
    const newPriority = feature.priority === 'wont' ? 'should' : 'wont'
    updateExtractedData({
      features: features.map(f => 
        f.id === feature.id ? { ...f, priority: newPriority } : f
      )
    })
  }

  return (
    <div className="space-y-4">
      <h3 className="text-lg font-semibold">Suggested Features</h3>
      
      <div className="grid gap-3">
        {features.length === 0 && (
          <div className="text-center text-sm text-muted-foreground p-4 border rounded-md border-dashed">
            No features extracted yet.
          </div>
        )}
        {features.map((feature) => (
          <Card key={feature.id} className="transition-all">
            <CardHeader className="p-4 flex flex-row items-center justify-between space-y-0">
              <div className="flex items-center gap-3 flex-1 overflow-hidden">
                <Checkbox 
                  checked={feature.priority !== 'wont'}
                  onCheckedChange={() => toggleFeatureStatus(feature)}
                />
                <div 
                  className={`flex-1 cursor-pointer font-medium truncate ${feature.priority === 'wont' ? 'text-muted-foreground line-through' : ''}`}
                  onClick={() => toggleExpand(feature.id)}
                >
                  {feature.name}
                </div>
                <Badge variant={handlePriorityColor(feature.priority)} className="shrink-0">
                  {feature.priority?.toUpperCase() ?? 'SHOULD'}
                </Badge>
              </div>
              <Button variant="ghost" size="sm" onClick={() => toggleExpand(feature.id)} className="ml-2">
                {expandedId === feature.id ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
              </Button>
            </CardHeader>
            
            {expandedId === feature.id && (
              <CardContent className="p-4 pt-0 text-sm text-muted-foreground">
                <p className="mb-2">{feature.description || "No description provided."}</p>
                <div className="flex justify-end">
                   <Button variant="destructive" size="sm" onClick={() => removeFeature(feature.id)}>
                     <Trash2 className="h-4 w-4 mr-2" /> Remove
                   </Button>
                </div>
              </CardContent>
            )}
          </Card>
        ))}
      </div>

      <div className="flex gap-2">
        <Input 
          placeholder="Add a missing feature..." 
          value={newFeatureName}
          onChange={(e) => setNewFeatureName(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && addFeature()}
        />
        <Button onClick={addFeature}>
          <Plus className="h-4 w-4" />
        </Button>
      </div>
    </div>
  )
}
