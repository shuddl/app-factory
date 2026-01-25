export type IntakeStage =
  | 'initial'
  | 'questions'
  | 'features'
  | 'screens'
  | 'design'
  | 'review'

export interface UserType {
  id: string
  name: string
  description?: string
}

export interface Feature {
  id: string
  name: string
  description?: string
  priority?: 'must' | 'should' | 'could' | 'wont'
}

export interface Screen {
  id: string
  name: string
  description?: string
}

export interface DesignDirection {
  style: string
  mood?: string
  references?: string[]
  colors?: string[]
  typography?: string[]
}

export interface ExtractedData {
  appType: string | null
  platforms: string[]
  userTypes: UserType[]
  features: Feature[]
  screens: Screen[]
  design: DesignDirection | null
  integrations: string[]
  timeline: string | null
}

export interface IntakeMessage {
  id: string
  project_id: string
  user_id: string
  type: string
  content: string
  metadata?: Record<string, unknown> | null
  created_at: string
  role: 'user' | 'assistant' | 'system'
}
