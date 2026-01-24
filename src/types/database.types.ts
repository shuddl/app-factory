// Generated types for App Factory Supabase schema
// Run: npx supabase gen types typescript --project-id YOUR_PROJECT_ID > src/types/database.types.ts

/* eslint-disable @typescript-eslint/no-explicit-any */

export type Database = {
  public: {
    Tables: {
      organizations: {
        Row: {
          id: string
          name: string
          slug: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          name: string
          slug: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          name?: string
          slug?: string
          created_at?: string
          updated_at?: string
        }
      }
      users: {
        Row: {
          id: string
          organization_id: string
          email: string
          full_name: string | null
          role: UserRole
          avatar_url: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id: string
          organization_id: string
          email: string
          full_name?: string | null
          role?: UserRole
          avatar_url?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          organization_id?: string
          email?: string
          full_name?: string | null
          role?: UserRole
          avatar_url?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      projects: {
        Row: {
          id: string
          organization_id: string
          name: string
          description: string | null
          status: ProjectStatus
          phase: ProjectPhase
          created_by: string
          assigned_developer_id: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          organization_id: string
          name: string
          description?: string | null
          status?: ProjectStatus
          phase?: ProjectPhase
          created_by: string
          assigned_developer_id?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          organization_id?: string
          name?: string
          description?: string | null
          status?: ProjectStatus
          phase?: ProjectPhase
          created_by?: string
          assigned_developer_id?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      specs: {
        Row: {
          id: string
          project_id: string
          version: number
          status: SpecStatus
          prd: any | null
          tech_spec: any | null
          wireframes: any | null
          assets: any | null
          created_by: string
          approved_by: string | null
          approved_at: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          project_id: string
          version?: number
          status?: SpecStatus
          prd?: any | null
          tech_spec?: any | null
          wireframes?: any | null
          assets?: any | null
          created_by: string
          approved_by?: string | null
          approved_at?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          project_id?: string
          version?: number
          status?: SpecStatus
          prd?: any | null
          tech_spec?: any | null
          wireframes?: any | null
          assets?: any | null
          created_by?: string
          approved_by?: string | null
          approved_at?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      prompt_sequences: {
        Row: {
          id: string
          project_id: string
          name: string
          description: string | null
          estimated_hours: number | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          project_id: string
          name: string
          description?: string | null
          estimated_hours?: number | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          project_id?: string
          name?: string
          description?: string | null
          estimated_hours?: number | null
          created_at?: string
          updated_at?: string
        }
      }
      prompt_steps: {
        Row: {
          id: string
          sequence_id: string
          step_number: number
          title: string
          prompt_text: string
          estimated_minutes: number | null
          status: PromptStatus
          output: string | null
          validation_rules: any | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          sequence_id: string
          step_number: number
          title: string
          prompt_text: string
          estimated_minutes?: number | null
          status?: PromptStatus
          output?: string | null
          validation_rules?: any | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          sequence_id?: string
          step_number?: number
          title?: string
          prompt_text?: string
          estimated_minutes?: number | null
          status?: PromptStatus
          output?: string | null
          validation_rules?: any | null
          created_at?: string
          updated_at?: string
        }
      }
      user_state: {
        Row: {
          id: string
          user_id: string
          project_id: string
          current_step_id: string | null
          last_activity: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          project_id: string
          current_step_id?: string | null
          last_activity?: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          project_id?: string
          current_step_id?: string | null
          last_activity?: string
          created_at?: string
          updated_at?: string
        }
      }
      quality_gates: {
        Row: {
          id: string
          project_id: string
          type: GateType
          title: string
          description: string | null
          required_approvers: any | null
          approved_by: any
          rejected_by: any
          status: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          project_id: string
          type: GateType
          title: string
          description?: string | null
          required_approvers?: any | null
          approved_by?: any
          rejected_by?: any
          status?: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          project_id?: string
          type?: GateType
          title?: string
          description?: string | null
          required_approvers?: any | null
          approved_by?: any
          rejected_by?: any
          status?: string
          created_at?: string
          updated_at?: string
        }
      }
      messages: {
        Row: {
          id: string
          project_id: string
          user_id: string
          type: string
          content: string
          metadata: any | null
          created_at: string
        }
        Insert: {
          id?: string
          project_id: string
          user_id: string
          type: string
          content: string
          metadata?: any | null
          created_at?: string
        }
        Update: {
          id?: string
          project_id?: string
          user_id?: string
          type?: string
          content?: string
          metadata?: any | null
          created_at?: string
        }
      }
      prompt_templates: {
        Row: {
          id: string
          name: string
          description: string | null
          category: string | null
          steps: any
          created_by: string | null
          is_public: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          name: string
          description?: string | null
          category?: string | null
          steps: any
          created_by?: string | null
          is_public?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          name?: string
          description?: string | null
          category?: string | null
          steps?: any
          created_by?: string | null
          is_public?: boolean
          created_at?: string
          updated_at?: string
        }
      }
      feedback: {
        Row: {
          id: string
          project_id: string
          user_id: string
          rating: number | null
          comment: string | null
          category: string | null
          created_at: string
        }
        Insert: {
          id?: string
          project_id: string
          user_id: string
          rating?: number | null
          comment?: string | null
          category?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          project_id?: string
          user_id?: string
          rating?: number | null
          comment?: string | null
          category?: string | null
          created_at?: string
        }
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      advance_project_phase: {
        Args: {
          p_project_id: string
          p_new_phase: ProjectPhase
        }
        Returns: undefined
      }
      get_project_context: {
        Args: {
          p_project_id: string
        }
        Returns: any
      }
      create_project_with_intake: {
        Args: {
          p_client_id: string
          p_title: string
          p_initial_idea: string
        }
        Returns: {
          id: string
          organization_id: string
          name: string
          description: string | null
          status: ProjectStatus
          phase: ProjectPhase
          created_by: string
          assigned_developer_id: string | null
          created_at: string
          updated_at: string
        }
      }
      assign_developer_to_project: {
        Args: {
          p_project_id: string
          p_developer_id: string
        }
        Returns: undefined
      }
      complete_prompt_step: {
        Args: {
          p_step_id: string
          p_output?: string
          p_output_files?: any
        }
        Returns: boolean
      }
      resolve_quality_gate: {
        Args: {
          p_gate_id: string
          p_passed: boolean
          p_notes?: string
          p_user_id: string
        }
        Returns: undefined
      }
      calculate_project_progress: {
        Args: {
          p_project_id: string
        }
        Returns: any
      }
    }
    Enums: {
      user_role: UserRole
      project_status: ProjectStatus
      project_phase: ProjectPhase
      spec_status: SpecStatus
      prompt_status: PromptStatus
      gate_type: GateType
    }
  }
}

// Enum types
export type UserRole = 'client' | 'developer' | 'admin'
export type ProjectStatus = 'intake_in_progress' | 'intake_complete' | 'spec_review' | 'spec_approved' | 'build_in_progress' | 'build_review' | 'revision_requested' | 'completed' | 'cancelled'
export type ProjectPhase = 'intake' | 'spec_generation' | 'client_approval' | 'build_init' | 'build_core' | 'build_ui' | 'build_integration' | 'testing' | 'deployment' | 'handoff'
export type SpecStatus = 'draft' | 'pending_approval' | 'approved' | 'revision_requested' | 'superseded'
export type PromptStatus = 'pending' | 'in_progress' | 'validating' | 'completed' | 'failed' | 'skipped'
export type GateType = 'client_approval' | 'developer_checkpoint' | 'automated_validation' | 'deployment_readiness'