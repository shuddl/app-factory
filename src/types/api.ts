import { z } from 'zod'

// API Request/Response types for App Factory

// Project APIs
export type CreateProjectRequest = {
  title: string
  description?: string
  initial_idea: string
}

export type CreateProjectResponse = {
  project_id: string
  status: 'success' | 'error'
  message?: string
}

// Intake APIs
export type SubmitIntakeRequest = {
  project_id: string
  responses: Record<string, unknown>
}

export type SubmitIntakeResponse = {
  status: 'success' | 'error'
  spec_generated: boolean
  message?: string
}

// Spec APIs
export type ApproveSpecRequest = {
  spec_id: string
  approved: boolean
  notes?: string
}

export type ApproveSpecResponse = {
  status: 'success' | 'error'
  message?: string
}

// Build APIs
export type CompleteStepRequest = {
  step_id: string
  output: string
  output_files?: Record<string, string>
}

export type CompleteStepResponse = {
  status: 'success' | 'error'
  validation_required: boolean
  message?: string
}

// Feedback APIs
export type SubmitFeedbackRequest = {
  project_id: string
  rating: number
  comment?: string
  category?: 'functionality' | 'design' | 'performance' | 'usability'
}

export type SubmitFeedbackResponse = {
  status: 'success' | 'error'
  message?: string
}

// Zod schemas for runtime validation
export const createProjectSchema = z.object({
  title: z.string().min(1, 'Title is required'),
  description: z.string().optional(),
  initial_idea: z.string().min(1, 'Initial idea is required')
})

export const submitIntakeSchema = z.object({
  project_id: z.string().uuid(),
  responses: z.record(z.string(), z.unknown())
})

export const approveSpecSchema = z.object({
  spec_id: z.string().uuid(),
  approved: z.boolean(),
  notes: z.string().optional()
})

export const completeStepSchema = z.object({
  step_id: z.string().uuid(),
  output: z.string().min(1, 'Output is required'),
  output_files: z.record(z.string(), z.string()).optional()
})

export const submitFeedbackSchema = z.object({
  project_id: z.string().uuid(),
  rating: z.number().min(1).max(5),
  comment: z.string().optional(),
  category: z.enum(['functionality', 'design', 'performance', 'usability']).optional()
})