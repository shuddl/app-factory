-- App Factory Database Helper Functions
-- Run this after RLS policies

-- Function to advance project phase
CREATE OR REPLACE FUNCTION advance_project_phase(p_project_id UUID, p_new_phase project_phase)
RETURNS VOID AS $$
DECLARE
  v_old_phase project_phase;
  v_project_name TEXT;
BEGIN
  -- Get current phase and project name
  SELECT phase, name INTO v_old_phase, v_project_name
  FROM projects WHERE id = p_project_id;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Project not found: %', p_project_id;
  END IF;

  -- Update project phase
  UPDATE projects SET phase = p_new_phase, updated_at = NOW()
  WHERE id = p_project_id;

  -- Update all user_state records for the project
  UPDATE user_state SET last_activity = NOW(), updated_at = NOW()
  WHERE project_id = p_project_id;

  -- Log phase transition in messages table
  INSERT INTO messages (project_id, user_id, type, content, metadata)
  VALUES (
    p_project_id,
    auth.uid(),
    'system',
    format('Project phase advanced from %s to %s', v_old_phase, p_new_phase),
    jsonb_build_object('old_phase', v_old_phase, 'new_phase', p_new_phase, 'transition_type', 'phase_advance')
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to get complete project context for AI
CREATE OR REPLACE FUNCTION get_project_context(p_project_id UUID)
RETURNS JSONB AS $$
DECLARE
  v_context JSONB;
BEGIN
  SELECT jsonb_build_object(
    'project', jsonb_build_object(
      'id', p.id,
      'name', p.name,
      'description', p.description,
      'status', p.status,
      'phase', p.phase,
      'created_at', p.created_at
    ),
    'spec', (
      SELECT jsonb_build_object(
        'id', s.id,
        'version', s.version,
        'status', s.status,
        'prd', s.prd,
        'tech_spec', s.tech_spec,
        'wireframes', s.wireframes,
        'assets', s.assets
      )
      FROM specs s
      WHERE s.project_id = p_project_id AND s.status = 'approved'
      ORDER BY s.version DESC
      LIMIT 1
    ),
    'prompt_sequence', (
      SELECT jsonb_build_object(
        'id', ps.id,
        'name', ps.name,
        'description', ps.description,
        'estimated_hours', ps.estimated_hours,
        'steps', (
          SELECT jsonb_agg(
            jsonb_build_object(
              'id', pst.id,
              'step_number', pst.step_number,
              'title', pst.title,
              'status', pst.status,
              'output', pst.output,
              'estimated_minutes', pst.estimated_minutes
            ) ORDER BY pst.step_number
          )
          FROM prompt_steps pst
          WHERE pst.sequence_id = ps.id
        )
      )
      FROM prompt_sequences ps
      WHERE ps.project_id = p_project_id
      LIMIT 1
    ),
    'recent_messages', (
      SELECT jsonb_agg(
        jsonb_build_object(
          'id', m.id,
          'user_id', m.user_id,
          'type', m.type,
          'content', m.content,
          'created_at', m.created_at
        ) ORDER BY m.created_at DESC
      )
      FROM messages m
      WHERE m.project_id = p_project_id
      ORDER BY m.created_at DESC
      LIMIT 10
    ),
    'pending_feedback', (
      SELECT jsonb_agg(
        jsonb_build_object(
          'id', f.id,
          'rating', f.rating,
          'comment', f.comment,
          'category', f.category,
          'created_at', f.created_at
        )
      )
      FROM feedback f
      WHERE f.project_id = p_project_id AND f.rating IS NULL
    )
  ) INTO v_context
  FROM projects p
  WHERE p.id = p_project_id;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Project not found: %', p_project_id;
  END IF;

  RETURN v_context;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to create project with initial intake
CREATE OR REPLACE FUNCTION create_project_with_intake(p_client_id UUID, p_title TEXT, p_initial_idea TEXT)
RETURNS projects AS $$
DECLARE
  v_project projects;
  v_org_id UUID;
BEGIN
  -- Get organization ID from client
  SELECT organization_id INTO v_org_id
  FROM users WHERE id = p_client_id;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Client not found: %', p_client_id;
  END IF;

  -- Create project
  INSERT INTO projects (organization_id, name, description, created_by)
  VALUES (v_org_id, p_title, p_initial_idea, p_client_id)
  RETURNING * INTO v_project;

  -- Create initial user_state for client
  INSERT INTO user_state (user_id, project_id)
  VALUES (p_client_id, v_project.id);

  -- Create placeholder spec (draft)
  INSERT INTO specs (project_id, prd, created_by)
  VALUES (
    v_project.id,
    jsonb_build_object('initial_idea', p_initial_idea),
    p_client_id
  );

  -- Log project creation
  INSERT INTO messages (project_id, user_id, type, content, metadata)
  VALUES (
    v_project.id,
    p_client_id,
    'system',
    'Project created with initial intake',
    jsonb_build_object('action', 'project_created', 'initial_idea', p_initial_idea)
  );

  RETURN v_project;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to assign developer to project
CREATE OR REPLACE FUNCTION assign_developer_to_project(p_project_id UUID, p_developer_id UUID)
RETURNS VOID AS $$
DECLARE
  v_project_status project_status;
  v_has_approved_spec BOOLEAN;
BEGIN
  -- Validate project exists and developer is in same org
  IF NOT EXISTS (
    SELECT 1 FROM projects p
    JOIN users u ON u.id = p_developer_id
    WHERE p.id = p_project_id AND p.organization_id = u.organization_id
  ) THEN
    RAISE EXCEPTION 'Invalid project or developer assignment';
  END IF;

  -- Check if project has approved spec
  SELECT status = 'spec_approved' INTO v_has_approved_spec
  FROM projects WHERE id = p_project_id;

  -- Update project developer
  UPDATE projects
  SET assigned_developer_id = p_developer_id, updated_at = NOW()
  WHERE id = p_project_id;

  -- Create user_state for developer
  INSERT INTO user_state (user_id, project_id)
  VALUES (p_developer_id, p_project_id)
  ON CONFLICT (user_id, project_id) DO NOTHING;

  -- If spec is approved, generate prompt sequence and advance phase
  IF v_has_approved_spec THEN
    -- Generate basic prompt sequence (would use template in real implementation)
    INSERT INTO prompt_sequences (project_id, name, description, estimated_hours)
    VALUES (p_project_id, 'Build Sequence', 'Generated build sequence', 40);

    -- Advance to build_init phase
    PERFORM advance_project_phase(p_project_id, 'build_init');
  END IF;

  -- Log assignment
  INSERT INTO messages (project_id, user_id, type, content, metadata)
  VALUES (
    p_project_id,
    auth.uid(),
    'system',
    format('Developer %s assigned to project', p_developer_id),
    jsonb_build_object('action', 'developer_assigned', 'developer_id', p_developer_id)
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to complete prompt step
CREATE OR REPLACE FUNCTION complete_prompt_step(p_step_id UUID, p_output TEXT, p_output_files JSONB DEFAULT NULL)
RETURNS BOOLEAN AS $$
DECLARE
  v_sequence_id UUID;
  v_project_id UUID;
  v_step_number INTEGER;
  v_total_steps INTEGER;
  v_validation_required BOOLEAN := false;
BEGIN
  -- Get step and sequence info
  SELECT ps.sequence_id, psq.project_id, ps.step_number
  INTO v_sequence_id, v_project_id, v_step_number
  FROM prompt_steps ps
  JOIN prompt_sequences psq ON psq.id = ps.sequence_id
  WHERE ps.id = p_step_id;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Step not found: %', p_step_id;
  END IF;

  -- Update step
  UPDATE prompt_steps
  SET status = 'validating', output = p_output, updated_at = NOW()
  WHERE id = p_step_id;

  -- Check if this completes the sequence
  SELECT COUNT(*) INTO v_total_steps
  FROM prompt_steps WHERE sequence_id = v_sequence_id;

  IF v_step_number = v_total_steps THEN
    -- Last step completed, create quality gate
    INSERT INTO quality_gates (project_id, type, title, description)
    VALUES (
      v_project_id,
      'developer_checkpoint',
      'Build Phase Complete',
      'All build steps completed, ready for client review'
    );
    v_validation_required := true;
  END IF;

  -- Log completion
  INSERT INTO messages (project_id, user_id, type, content, metadata)
  VALUES (
    v_project_id,
    auth.uid(),
    'system',
    format('Step %s completed', v_step_number),
    jsonb_build_object('action', 'step_completed', 'step_id', p_step_id, 'output_length', length(p_output))
  );

  RETURN v_validation_required;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to resolve quality gate
CREATE OR REPLACE FUNCTION resolve_quality_gate(p_gate_id UUID, p_passed BOOLEAN, p_notes TEXT, p_user_id UUID)
RETURNS VOID AS $$
DECLARE
  v_gate quality_gates;
  v_project_id UUID;
  v_can_resolve BOOLEAN := false;
BEGIN
  -- Get gate info
  SELECT * INTO v_gate FROM quality_gates WHERE id = p_gate_id;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Quality gate not found: %', p_gate_id;
  END IF;

  v_project_id := v_gate.project_id;

  -- Check permissions based on gate type
  IF v_gate.type = 'client_approval' THEN
    SELECT auth.is_project_client(v_project_id) INTO v_can_resolve;
  ELSIF v_gate.type = 'developer_checkpoint' THEN
    SELECT auth.is_project_developer(v_project_id) INTO v_can_resolve;
  ELSE
    v_can_resolve := true; -- Automated gates can be resolved by anyone with access
  END IF;

  IF NOT v_can_resolve THEN
    RAISE EXCEPTION 'User not authorized to resolve this gate';
  END IF;

  -- Update gate
  UPDATE quality_gates
  SET
    status = CASE WHEN p_passed THEN 'approved' ELSE 'rejected' END,
    approved_by = CASE WHEN p_passed THEN approved_by || jsonb_build_array(p_user_id) ELSE approved_by END,
    rejected_by = CASE WHEN NOT p_passed THEN rejected_by || jsonb_build_array(p_user_id) ELSE rejected_by END,
    updated_at = NOW()
  WHERE id = p_gate_id;

  -- Handle project status changes
  IF p_passed THEN
    -- Advance to next phase based on gate type
    IF v_gate.type = 'client_approval' THEN
      UPDATE projects SET status = 'spec_approved' WHERE id = v_project_id;
    ELSIF v_gate.type = 'developer_checkpoint' THEN
      UPDATE projects SET status = 'build_review' WHERE id = v_project_id;
    END IF;
  ELSE
    -- Set revision requested
    UPDATE projects SET status = 'revision_requested' WHERE id = v_project_id;
  END IF;

  -- Log resolution
  INSERT INTO messages (project_id, user_id, type, content, metadata)
  VALUES (
    v_project_id,
    p_user_id,
    'system',
    format('Quality gate %s: %s', v_gate.title, CASE WHEN p_passed THEN 'approved' ELSE 'rejected' END),
    jsonb_build_object('gate_id', p_gate_id, 'passed', p_passed, 'notes', p_notes)
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to calculate project progress
CREATE OR REPLACE FUNCTION calculate_project_progress(p_project_id UUID)
RETURNS JSONB AS $$
DECLARE
  v_result JSONB;
  v_total_steps INTEGER;
  v_completed_steps INTEGER;
  v_current_step INTEGER;
BEGIN
  -- Get step counts
  SELECT
    COUNT(*) as total,
    COUNT(*) FILTER (WHERE status IN ('completed', 'validating')) as completed,
    MIN(step_number) FILTER (WHERE status NOT IN ('completed', 'validating')) as current
  INTO v_total_steps, v_completed_steps, v_current_step
  FROM prompt_steps ps
  JOIN prompt_sequences psq ON psq.id = ps.sequence_id
  WHERE psq.project_id = p_project_id;

  -- Calculate progress
  SELECT jsonb_build_object(
    'percent_complete', CASE WHEN v_total_steps > 0 THEN (v_completed_steps::FLOAT / v_total_steps::FLOAT) * 100 ELSE 0 END,
    'current_step', COALESCE(v_current_step, v_total_steps + 1),
    'total_steps', v_total_steps,
    'completed_steps', v_completed_steps,
    'estimated_completion', NULL, -- Would calculate based on remaining time
    'phase_breakdown', (
      SELECT jsonb_object_agg(phase, count)
      FROM (
        SELECT
          CASE
            WHEN step_number <= 2 THEN 'build_init'
            WHEN step_number <= 5 THEN 'build_core'
            WHEN step_number <= 8 THEN 'build_ui'
            WHEN step_number <= 10 THEN 'build_integration'
            ELSE 'testing'
          END as phase,
          COUNT(*) as count
        FROM prompt_steps ps
        JOIN prompt_sequences psq ON psq.id = ps.sequence_id
        WHERE psq.project_id = p_project_id
        GROUP BY 1
      ) t
    )
  ) INTO v_result;

  RETURN v_result;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;