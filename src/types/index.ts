// Re-export database types
export type {
  Database,
  UserRole,
  ProjectStatus,
  ProjectPhase,
  SpecStatus,
  PromptStatus,
  GateType
} from './database.types'

import type { Database } from './database.types'

// Table type aliases
export type User = Database['public']['Tables']['users']['Row']
export type Organization = Database['public']['Tables']['organizations']['Row']
export type Project = Database['public']['Tables']['projects']['Row']
export type Spec = Database['public']['Tables']['specs']['Row']
export type PromptSequence = Database['public']['Tables']['prompt_sequences']['Row']
export type PromptStep = Database['public']['Tables']['prompt_steps']['Row']
export type UserState = Database['public']['Tables']['user_state']['Row']
export type QualityGate = Database['public']['Tables']['quality_gates']['Row']
export type Message = Database['public']['Tables']['messages']['Row']
export type PromptTemplate = Database['public']['Tables']['prompt_templates']['Row']
export type Feedback = Database['public']['Tables']['feedback']['Row']

// Insert types
export type UserInsert = Database['public']['Tables']['users']['Insert']
export type OrganizationInsert = Database['public']['Tables']['organizations']['Insert']
export type ProjectInsert = Database['public']['Tables']['projects']['Insert']
export type SpecInsert = Database['public']['Tables']['specs']['Insert']
export type PromptSequenceInsert = Database['public']['Tables']['prompt_sequences']['Insert']
export type PromptStepInsert = Database['public']['Tables']['prompt_steps']['Insert']
export type UserStateInsert = Database['public']['Tables']['user_state']['Insert']
export type QualityGateInsert = Database['public']['Tables']['quality_gates']['Insert']
export type MessageInsert = Database['public']['Tables']['messages']['Insert']
export type PromptTemplateInsert = Database['public']['Tables']['prompt_templates']['Insert']
export type FeedbackInsert = Database['public']['Tables']['feedback']['Insert']

// Update types
export type UserUpdate = Database['public']['Tables']['users']['Update']
export type OrganizationUpdate = Database['public']['Tables']['organizations']['Update']
export type ProjectUpdate = Database['public']['Tables']['projects']['Update']
export type SpecUpdate = Database['public']['Tables']['specs']['Update']
export type PromptSequenceUpdate = Database['public']['Tables']['prompt_sequences']['Update']
export type PromptStepUpdate = Database['public']['Tables']['prompt_steps']['Update']
export type UserStateUpdate = Database['public']['Tables']['user_state']['Update']
export type QualityGateUpdate = Database['public']['Tables']['quality_gates']['Update']
export type MessageUpdate = Database['public']['Tables']['messages']['Update']
export type PromptTemplateUpdate = Database['public']['Tables']['prompt_templates']['Update']
export type FeedbackUpdate = Database['public']['Tables']['feedback']['Update']

// Extended types for common use cases

/** Project with its latest approved spec */
export type ProjectWithSpec = Project & {
  spec?: Spec | null
}

/** Project with calculated progress information */
export type ProjectWithProgress = Project & {
  progress: {
    percent_complete: number
    current_step: number
    total_steps: number
    completed_steps: number
    estimated_completion: string | null
    phase_breakdown: Record<string, number>
  }
}

/** Prompt step with injected context variables */
export type PromptStepWithContext = PromptStep & {
  context_variables: Record<string, unknown>
}

/** Typed JSON structures for spec fields */
export type SpecPRD = {
  overview: string
  features: Array<{
    id: string
    name: string
    description: string
    acceptance_criteria: string[]
  }>
  user_stories: string[]
  constraints: string[]
}

export type SpecTechSpec = {
  tech_stack: string[]
  architecture: string
  data_models: Array<{
    name: string
    fields: Array<{
      name: string
      type: string
      required: boolean
      description?: string
    }>
  }>
  apis: Array<{
    endpoint: string
    method: string
    description: string
    request?: Record<string, unknown>
    response?: Record<string, unknown>
  }>
}

export type SpecWireframes = {
  screens: Array<{
    id: string
    name: string
    description: string
    navigation: string[]
    components: string[]
  }>
}

export type SpecAssets = {
  colors: Array<{
    name: string
    hex: string
    usage: string
  }>
  fonts: Array<{
    name: string
    weight: string
    usage: string
  }>
  icons: string[]
  images: string[]
}

/** Preview record from build_previews table */
export type Preview = {
  id: string
  project_id: string
  preview_type: string
  platform: string
  eas_build_id?: string
  expo_qr_code_url?: string
  expo_update_url?: string
  testflight_public_link?: string
  eas_build_url?: string
  eas_build_logs_url?: string
  eas_build_status?: string
  build_version?: string
  environment?: string
  created_at: string
  expires_at?: string
  notes?: string
}

/** Build record from build_previews table (same structure) */
export type Build = Preview

export * from './intake'