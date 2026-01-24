-- App Factory Row Level Security Policies
-- Run this after the initial schema migration

-- Helper functions for RLS policies
CREATE OR REPLACE FUNCTION auth.user_organization_id()
RETURNS UUID AS $$
  SELECT organization_id FROM users WHERE id = auth.uid();
$$ LANGUAGE SQL SECURITY DEFINER;

CREATE OR REPLACE FUNCTION auth.is_project_participant(p_project_id UUID)
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1 FROM projects p
    WHERE p.id = p_project_id
    AND (
      p.created_by = auth.uid() -- User is the client
      OR p.assigned_developer_id = auth.uid() -- User is the developer
    )
  );
$$ LANGUAGE SQL SECURITY DEFINER;

CREATE OR REPLACE FUNCTION auth.is_project_client(p_project_id UUID)
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1 FROM projects p
    WHERE p.id = p_project_id AND p.created_by = auth.uid()
  );
$$ LANGUAGE SQL SECURITY DEFINER;

CREATE OR REPLACE FUNCTION auth.is_project_developer(p_project_id UUID)
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1 FROM projects p
    WHERE p.id = p_project_id AND p.assigned_developer_id = auth.uid()
  );
$$ LANGUAGE SQL SECURITY DEFINER;

-- Organizations policies
-- Users can only view their own organization
CREATE POLICY "Users can view their own organization" ON organizations
  FOR SELECT USING (id = auth.user_organization_id());

-- Users can update their own organization (admins only)
CREATE POLICY "Admins can update their organization" ON organizations
  FOR UPDATE USING (
    id = auth.user_organization_id()
    AND EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role = 'admin')
  );

-- Users policies
-- Users can view and update their own profile
CREATE POLICY "Users can view their own profile" ON users
  FOR SELECT USING (id = auth.uid());

CREATE POLICY "Users can update their own profile" ON users
  FOR UPDATE USING (id = auth.uid());

-- Users can view other users in the same organization
CREATE POLICY "Users can view organization members" ON users
  FOR SELECT USING (organization_id = auth.user_organization_id());

-- Projects policies
-- Clients can view/create their own projects
CREATE POLICY "Clients can view their projects" ON projects
  FOR SELECT USING (created_by = auth.uid());

CREATE POLICY "Clients can create projects" ON projects
  FOR INSERT WITH CHECK (
    organization_id = auth.user_organization_id()
    AND created_by = auth.uid()
  );

-- Developers can view projects assigned to them
CREATE POLICY "Developers can view assigned projects" ON projects
  FOR SELECT USING (assigned_developer_id = auth.uid());

-- Clients can update their projects (limited fields)
CREATE POLICY "Clients can update their projects" ON projects
  FOR UPDATE USING (created_by = auth.uid())
  WITH CHECK (created_by = auth.uid());

-- Developers can update assigned projects (limited fields)
CREATE POLICY "Developers can update assigned projects" ON projects
  FOR UPDATE USING (assigned_developer_id = auth.uid())
  WITH CHECK (assigned_developer_id = auth.uid());

-- Specs policies
-- Clients can view specs for their projects
CREATE POLICY "Clients can view project specs" ON specs
  FOR SELECT USING (auth.is_project_client(project_id));

-- Developers can view specs for assigned projects
CREATE POLICY "Developers can view assigned project specs" ON specs
  FOR SELECT USING (auth.is_project_developer(project_id));

-- Only system (via service role) can create/update specs
-- (No policies for INSERT/UPDATE - handled by service role)

-- Clients can approve specs (trigger status change)
CREATE POLICY "Clients can approve specs" ON specs
  FOR UPDATE USING (
    auth.is_project_client(project_id)
    AND status = 'pending_approval'
  );

-- Prompt sequences policies
-- Developers can view sequences for assigned projects
CREATE POLICY "Developers can view assigned project sequences" ON prompt_sequences
  FOR SELECT USING (auth.is_project_developer(project_id));

-- Developers can create/update sequences for assigned projects
CREATE POLICY "Developers can manage assigned project sequences" ON prompt_sequences
  FOR ALL USING (auth.is_project_developer(project_id));

-- Prompt steps policies
-- Developers can view steps for assigned projects
CREATE POLICY "Developers can view assigned project steps" ON prompt_steps
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM prompt_sequences ps
      WHERE ps.id = prompt_steps.sequence_id
      AND auth.is_project_developer(ps.project_id)
    )
  );

-- Developers can update step status and output
CREATE POLICY "Developers can update assigned project steps" ON prompt_steps
  FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM prompt_sequences ps
      WHERE ps.id = prompt_steps.sequence_id
      AND auth.is_project_developer(ps.project_id)
    )
  );

-- Clients can view steps for progress tracking (read-only)
CREATE POLICY "Clients can view project steps" ON prompt_steps
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM prompt_sequences ps
      WHERE ps.id = prompt_steps.sequence_id
      AND auth.is_project_client(ps.project_id)
    )
  );

-- User state policies
-- Users can only view/update their own state records
CREATE POLICY "Users can manage their own state" ON user_state
  FOR ALL USING (user_id = auth.uid());

-- Quality gates policies
-- Both client and developer can view gates for their projects
CREATE POLICY "Project participants can view quality gates" ON quality_gates
  FOR SELECT USING (auth.is_project_participant(project_id));

-- Appropriate party can resolve gates based on gate_type
CREATE POLICY "Clients can resolve client approval gates" ON quality_gates
  FOR UPDATE USING (
    auth.is_project_client(project_id)
    AND type = 'client_approval'
  );

CREATE POLICY "Developers can resolve developer checkpoint gates" ON quality_gates
  FOR UPDATE USING (
    auth.is_project_developer(project_id)
    AND type = 'developer_checkpoint'
  );

-- Messages policies
-- Project participants can view messages
CREATE POLICY "Project participants can view messages" ON messages
  FOR SELECT USING (auth.is_project_participant(project_id));

-- Users can create messages for their projects
CREATE POLICY "Users can create messages for their projects" ON messages
  FOR INSERT WITH CHECK (auth.is_project_participant(project_id) AND user_id = auth.uid());

-- Prompt templates policies
-- All authenticated users can view public templates
CREATE POLICY "Users can view public templates" ON prompt_templates
  FOR SELECT USING (is_public = true);

-- Users can create their own templates
CREATE POLICY "Users can manage their own templates" ON prompt_templates
  FOR ALL USING (created_by = auth.uid());

-- Feedback policies
-- Clients can create and view their feedback
CREATE POLICY "Clients can manage their feedback" ON feedback
  FOR ALL USING (auth.is_project_client(project_id) AND user_id = auth.uid());

-- Developers can view and resolve feedback on assigned projects
CREATE POLICY "Developers can view assigned project feedback" ON feedback
  FOR SELECT USING (auth.is_project_developer(project_id));