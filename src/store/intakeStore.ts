import { create } from 'zustand'
import { createClient } from '@/lib/supabase/client'
import { useAuthStore } from '@/store/authStore'
import type { Project, Spec } from '@/types'
import type {
  ExtractedData,
  IntakeMessage,
  IntakeStage,
} from '@/types/intake'

const intakeStages: IntakeStage[] = [
  'initial',
  'questions',
  'features',
  'screens',
  'design',
  'review',
]

const defaultExtractedData: ExtractedData = {
  appType: null,
  platforms: [],
  userTypes: [],
  features: [],
  screens: [],
  design: null,
  integrations: [],
  timeline: null,
}

interface IntakeState {
  currentProject: Project | null
  currentSpec: Spec | null
  messages: IntakeMessage[]
  intakeStage: IntakeStage
  extractedData: ExtractedData
  isLoading: boolean
  isStreaming: boolean
  isGeneratingSpec: boolean
  error: string | null
  initializeIntake: (projectId: string) => Promise<void>
  createNewProject: (title: string, initialIdea: string) => Promise<void>
  sendMessage: (content: string) => Promise<void>
  appendStreamChunk: (chunk: string) => void
  finalizeResponse: (fullResponse: string, extracted: Partial<ExtractedData>) => Promise<void>
  updateExtractedData: (data: Partial<ExtractedData>) => void
  advanceStage: (stage: IntakeStage) => void
  generateSpec: (summary: string) => Promise<void>
  approveSpec: () => Promise<void>
  reset: () => void
  getProgressPercent: () => number
  canAdvance: () => boolean
}

export const useIntakeStore = create<IntakeState>((set, get) => ({
  currentProject: null,
  currentSpec: null,
  messages: [],
  intakeStage: 'initial',
  extractedData: defaultExtractedData,
  isLoading: false,
  isStreaming: false,
  isGeneratingSpec: false,
  error: null,

  initializeIntake: async (projectId) => {
    set({ isLoading: true, error: null })
    const supabase = createClient()

    try {
      const { data: project, error: projectError } = await supabase
        .from('projects')
        .select('*')
        .eq('id', projectId)
        .single()

      if (projectError) throw projectError

      const { data: spec } = await supabase
        .from('specs')
        .select('*')
        .eq('project_id', projectId)
        .order('version', { ascending: false })
        .limit(1)
        .maybeSingle()

      const { data: rawMessages } = await supabase
        .from('messages')
        .select('*')
        .eq('project_id', projectId)
        .eq('type', 'intake')
        .order('created_at', { ascending: true })

      const authUser = useAuthStore.getState().user
      const messages: IntakeMessage[] = (rawMessages ?? []).map((msg) => {
        const roleFromMetadata = (msg.metadata as Record<string, unknown> | null)?.role
        const inferredRole = authUser && msg.user_id === authUser.id ? 'user' : 'assistant'
        return {
          ...msg,
          role: (roleFromMetadata as IntakeMessage['role']) ?? inferredRole,
        }
      })

      set({
        currentProject: project,
        currentSpec: spec ?? null,
        messages,
        isLoading: false,
      })
    } catch (err) {
      const error = err instanceof Error ? err.message : 'Failed to load intake'
      set({ error, isLoading: false })
    }
  },

  createNewProject: async (title, initialIdea) => {
    set({ isLoading: true, error: null })
    const supabase = createClient()
    const authUser = useAuthStore.getState().user

    if (!authUser) {
      set({ error: 'You must be signed in to create a project', isLoading: false })
      return
    }

    try {
      const { data: project, error: projectError } = await supabase
        .rpc('create_project_with_intake', {
          p_client_id: authUser.id,
          p_title: title,
          p_initial_idea: initialIdea,
        })
        .single()

      if (projectError) throw projectError

      const { data: message } = await supabase
        .from('messages')
        .insert({
          project_id: project.id,
          user_id: authUser.id,
          type: 'intake',
          content: initialIdea,
          metadata: { role: 'user', stage: 'initial' },
        })
        .select('*')
        .single()

      const intakeMessage: IntakeMessage | null = message
        ? { ...message, role: 'user' }
        : null

      set({
        currentProject: project,
        messages: intakeMessage ? [intakeMessage] : [],
        intakeStage: 'questions',
        extractedData: defaultExtractedData,
        isLoading: false,
      })
    } catch (err) {
      const error = err instanceof Error ? err.message : 'Failed to create project'
      set({ error, isLoading: false })
    }
  },

  sendMessage: async (content) => {
    const supabase = createClient()
    const authUser = useAuthStore.getState().user
    const project = get().currentProject

    if (!authUser || !project) {
      set({ error: 'Missing project or user context' })
      return
    }

    const optimistic: IntakeMessage = {
      id: crypto.randomUUID(),
      project_id: project.id,
      user_id: authUser.id,
      type: 'intake',
      content,
      metadata: { role: 'user' },
      created_at: new Date().toISOString(),
      role: 'user',
    }

    set((state) => ({
      messages: [...state.messages, optimistic],
      isStreaming: true,
      error: null,
    }))

    const { data: message, error } = await supabase
      .from('messages')
      .insert({
        project_id: project.id,
        user_id: authUser.id,
        type: 'intake',
        content,
        metadata: { role: 'user' },
      })
      .select('*')
      .single()

    if (error) {
      set({ error: error.message, isStreaming: false })
      return
    }

    if (message) {
      set((state) => ({
        messages: state.messages.map((msg) =>
          msg.id === optimistic.id ? { ...message, role: 'user' } : msg
        ),
      }))
    }
  },

  appendStreamChunk: (chunk) => {
    set((state) => {
      const messages = [...state.messages]
      const last = messages[messages.length - 1]

      if (last && last.role === 'assistant') {
        messages[messages.length - 1] = {
          ...last,
          content: `${last.content}${chunk}`,
          metadata: { ...(last.metadata ?? {}), streaming: true },
        }
        return { messages }
      }

      const newMessage: IntakeMessage = {
        id: crypto.randomUUID(),
        project_id: state.currentProject?.id ?? '',
        user_id: state.currentProject?.created_by ?? '',
        type: 'intake',
        content: chunk,
        metadata: { role: 'assistant', streaming: true },
        created_at: new Date().toISOString(),
        role: 'assistant',
      }

      return { messages: [...messages, newMessage] }
    })
  },

  finalizeResponse: async (fullResponse, extracted) => {
    const supabase = createClient()
    const project = get().currentProject
    const authUser = useAuthStore.getState().user

    if (!project || !authUser) {
      set({ error: 'Missing project or user context', isStreaming: false })
      return
    }

    set((state) => {
      const messages = [...state.messages]
      const last = messages[messages.length - 1]

      if (last && last.role === 'assistant') {
        messages[messages.length - 1] = {
          ...last,
          content: fullResponse,
          metadata: { ...(last.metadata ?? {}), streaming: false },
        }
      } else {
        messages.push({
          id: crypto.randomUUID(),
          project_id: project.id,
          user_id: authUser.id,
          type: 'intake',
          content: fullResponse,
          metadata: { role: 'assistant', streaming: false },
          created_at: new Date().toISOString(),
          role: 'assistant',
        })
      }

      return {
        messages,
        extractedData: { ...state.extractedData, ...extracted },
        isStreaming: false,
      }
    })

    await supabase.from('messages').insert({
      project_id: project.id,
      user_id: authUser.id,
      type: 'intake',
      content: fullResponse,
      metadata: { role: 'assistant' },
    })
  },

  updateExtractedData: (data) =>
    set((state) => ({
      extractedData: { ...state.extractedData, ...data },
    })),

  advanceStage: (stage) => set({ intakeStage: stage }),

  generateSpec: async (summary) => {
    const project = get().currentProject

    if (!project) {
      set({ error: 'Missing project context' })
      return
    }

    set({ isGeneratingSpec: true, error: null })

    const response = await fetch(`/api/projects/${project.id}/spec/generate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        summary,
        extractedData: get().extractedData,
      }),
    })

    if (!response.ok) {
      const error = await response.json()
      set({ error: error.error ?? 'Failed to generate spec', isGeneratingSpec: false })
      return
    }

    const data = await response.json()
    set({ currentSpec: data.spec ?? null, isGeneratingSpec: false })
  },

  approveSpec: async () => {
    const project = get().currentProject

    if (!project) {
      set({ error: 'Missing project context' })
      return
    }

    const response = await fetch(`/api/projects/${project.id}/spec/approve`, {
      method: 'POST',
    })

    if (!response.ok) {
      const error = await response.json()
      set({ error: error.error ?? 'Failed to approve spec' })
    }
  },

  reset: () =>
    set({
      currentProject: null,
      currentSpec: null,
      messages: [],
      intakeStage: 'initial',
      extractedData: defaultExtractedData,
      isLoading: false,
      isStreaming: false,
      isGeneratingSpec: false,
      error: null,
    }),

  getProgressPercent: () => {
    const stageIndex = intakeStages.indexOf(get().intakeStage)
    return Math.round(((stageIndex + 1) / intakeStages.length) * 100)
  },

  canAdvance: () => {
    const stageIndex = intakeStages.indexOf(get().intakeStage)
    return stageIndex < intakeStages.length - 1
  },
}))
