-- App Factory Initial Schema Migration
-- Run this in Supabase SQL Editor

-- Create custom types
CREATE TYPE user_role AS ENUM ('client', 'developer', 'admin');
CREATE TYPE project_status AS ENUM (
  'intake_in_progress', 'intake_complete', 'spec_review', 'spec_approved',
  'build_in_progress', 'build_review', 'revision_requested', 'completed', 'cancelled'
);
CREATE TYPE project_phase AS ENUM (
  'intake', 'spec_generation', 'client_approval', 'build_init', 'build_core',
  'build_ui', 'build_integration', 'testing', 'deployment', 'handoff'
);
CREATE TYPE spec_status AS ENUM ('draft', 'pending_approval', 'approved', 'revision_requested', 'superseded');
CREATE TYPE prompt_status AS ENUM ('pending', 'in_progress', 'validating', 'completed', 'failed', 'skipped');
CREATE TYPE gate_type AS ENUM ('client_approval', 'developer_checkpoint', 'automated_validation', 'deployment_readiness');

-- Organizations table (multi-tenant support)
CREATE TABLE organizations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Users table (extended profile linked to auth.users)
CREATE TABLE users (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  full_name TEXT,
  role user_role NOT NULL DEFAULT 'client',
  avatar_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Projects table (central entity with status tracking)
CREATE TABLE projects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  description TEXT,
  status project_status NOT NULL DEFAULT 'intake_in_progress',
  phase project_phase NOT NULL DEFAULT 'intake',
  created_by UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  assigned_developer_id UUID REFERENCES users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Specs table (versioned specifications with JSON fields)
CREATE TABLE specs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  version INTEGER NOT NULL DEFAULT 1,
  status spec_status NOT NULL DEFAULT 'draft',
  prd JSONB, -- Product Requirements Document
  tech_spec JSONB, -- Technical specifications
  wireframes JSONB, -- Wireframe data
  assets JSONB, -- Asset references
  created_by UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  approved_by UUID REFERENCES users(id) ON DELETE SET NULL,
  approved_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(project_id, version)
);

-- Prompt sequences table (build choreography containers)
CREATE TABLE prompt_sequences (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  description TEXT,
  estimated_hours INTEGER,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Prompt steps table (individual steps in sequences)
CREATE TABLE prompt_steps (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  sequence_id UUID NOT NULL REFERENCES prompt_sequences(id) ON DELETE CASCADE,
  step_number INTEGER NOT NULL,
  title TEXT NOT NULL,
  prompt_text TEXT NOT NULL,
  estimated_minutes INTEGER,
  status prompt_status NOT NULL DEFAULT 'pending',
  output TEXT,
  validation_rules JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(sequence_id, step_number)
);

-- User state table (tracks user position in flows)
CREATE TABLE user_state (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  current_step_id UUID REFERENCES prompt_steps(id) ON DELETE SET NULL,
  last_activity TIMESTAMPTZ DEFAULT NOW(),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, project_id)
);

-- Quality gates table (approval checkpoints)
CREATE TABLE quality_gates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  type gate_type NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  required_approvers JSONB, -- Array of user IDs or roles
  approved_by JSONB DEFAULT '[]', -- Array of user IDs who approved
  rejected_by JSONB DEFAULT '[]', -- Array of user IDs who rejected
  status TEXT NOT NULL DEFAULT 'pending', -- 'pending', 'approved', 'rejected'
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Messages table (conversation history and audit trail)
CREATE TABLE messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  type TEXT NOT NULL, -- 'user_input', 'ai_response', 'system', 'approval'
  content TEXT NOT NULL,
  metadata JSONB, -- Additional data like AI model used, tokens, etc.
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Prompt templates table (reusable prompt sequences)
CREATE TABLE prompt_templates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  description TEXT,
  category TEXT,
  steps JSONB NOT NULL, -- Array of step templates
  created_by UUID REFERENCES users(id) ON DELETE SET NULL,
  is_public BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Feedback table (client feedback on builds)
CREATE TABLE feedback (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  rating INTEGER CHECK (rating >= 1 AND rating <= 5),
  comment TEXT,
  category TEXT, -- 'functionality', 'design', 'performance', 'usability'
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create indexes for performance
CREATE INDEX idx_users_organization_id ON users(organization_id);
CREATE INDEX idx_projects_organization_id ON projects(organization_id);
CREATE INDEX idx_projects_created_by ON projects(created_by);
CREATE INDEX idx_projects_assigned_developer ON projects(assigned_developer_id);
CREATE INDEX idx_specs_project_id ON specs(project_id);
CREATE INDEX idx_prompt_sequences_project_id ON prompt_sequences(project_id);
CREATE INDEX idx_prompt_steps_sequence_id ON prompt_steps(sequence_id);
CREATE INDEX idx_user_state_user_id ON user_state(user_id);
CREATE INDEX idx_user_state_project_id ON user_state(project_id);
CREATE INDEX idx_quality_gates_project_id ON quality_gates(project_id);
CREATE INDEX idx_messages_project_id ON messages(project_id);
CREATE INDEX idx_feedback_project_id ON feedback(project_id);

-- Enable RLS on all tables
ALTER TABLE organizations ENABLE ROW LEVEL SECURITY;
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE specs ENABLE ROW LEVEL SECURITY;
ALTER TABLE prompt_sequences ENABLE ROW LEVEL SECURITY;
ALTER TABLE prompt_steps ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_state ENABLE ROW LEVEL SECURITY;
ALTER TABLE quality_gates ENABLE ROW LEVEL SECURITY;
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE prompt_templates ENABLE ROW LEVEL SECURITY;
ALTER TABLE feedback ENABLE ROW LEVEL SECURITY;