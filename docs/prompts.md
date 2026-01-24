# APP FACTORY: Build Orchestration Prompt Package

## AI Coding Agent Execution Playbook

### Version 1.0 | Sequential Build Instructions

---

# OVERVIEW

This document contains **copy-paste-ready prompts** for building the App Factory platform using AI coding assistants (Cursor, Windsurf, Claude Code, GitHub Copilot).

**Estimated Total Build Time:** 46-68 hours  
**Total Prompts:** 55  
**Phases:** 7

**Prerequisites:**

- Node.js 18+ installed
- Supabase account created
- Anthropic API key obtained
- Vercel account (for deployment)
- Git initialized
- Expo account with EAS access (for Phase 4.5)

---

# PHASE 1: FOUNDATION & SCAFFOLD

## Goal: Initialize project, set up Supabase with complete schema, implement auth, establish layout structure

**Estimated Time:** 6-8 hours  
**Prompts in Phase:** 9

### Validation Step

Before proceeding to Phase 2, verify:

- [ ] `npm run dev` starts without errors on `localhost:3000`
- [ ] Supabase dashboard shows all 12 tables created with correct columns
- [ ] Magic link authentication works (signup → email → redirect → session)
- [ ] Protected routes redirect unauthenticated users to `/login`
- [ ] RLS policies prevent unauthorized data access (test via Supabase SQL editor)

---

### [Agent Prompt 1.1 - Project Initialization]

```text
Create a new Next.js 14 project for "App Factory" - an AI-native rapid application development platform.

PROJECT SETUP:
1. Initialize with: npx create-next-app@latest app-factory --typescript --tailwind --eslint --app --src-dir --import-alias "@/*"

2. Install core dependencies:
npm install @supabase/supabase-js @supabase/ssr zustand @tanstack/react-query zod
npm install lucide-react class-variance-authority clsx tailwind-merge
npm install -D @types/node

3. Install shadcn/ui:
npx shadcn@latest init
- Style: Default
- Base color: Slate
- CSS variables: Yes

4. Add these shadcn components:
npx shadcn@latest add button card input label textarea select dialog alert toast tabs badge avatar dropdown-menu separator sheet skeleton

5. Create the following folder structure inside /src:
/src
├── /app
│   ├── /(auth)
│   │   ├── /login
│   │   └── /signup
│   ├── /(dashboard)
│   │   ├── /client
│   │   └── /developer
│   ├── /api
│   └── layout.tsx
├── /components
│   ├── /ui (shadcn components go here)
│   ├── /forms
│   ├── /layout
│   └── /features
├── /lib
│   ├── supabase/
│   ├── ai/
│   └── utils/
├── /hooks
├── /store
├── /types
└── /constants

6. Create a `.env.local` file with placeholder variables:
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
ANTHROPIC_API_KEY=
NEXT_PUBLIC_APP_URL=http://localhost:3000

Output the complete folder structure and package.json when done.
```

---

### [Agent Prompt 1.2 - Supabase Client Configuration]

```
Set up Supabase client configuration for App Factory with proper SSR support for Next.js App Router.

Referencing the tech stack: We're using Supabase for auth, database, and realtime.

Create these files:

1. `/src/lib/supabase/client.ts` - Browser client for client components
- Use createBrowserClient from @supabase/ssr
- Export a function that creates the client with proper typing

2. `/src/lib/supabase/server.ts` - Server client for server components and route handlers
- Use createServerClient from @supabase/ssr
- Handle cookies properly for Next.js App Router
- Export functions for: createClient (server components), createRouteHandlerClient (API routes)

3. `/src/lib/supabase/middleware.ts` - Middleware helper for auth session refresh
- Create updateSession function that refreshes auth tokens
- Handle cookie management for session persistence

4. `/src/middleware.ts` - Root middleware file
- Protect routes under /(dashboard)/*
- Redirect unauthenticated users to /login
- Allow public access to /(auth)/* and /api/webhook/*
- Use the middleware helper from supabase/middleware.ts

5. `/src/types/database.types.ts` - Placeholder for generated types
- Add a comment explaining this will be generated from Supabase CLI
- Export a placeholder Database type for now

Ensure all clients are properly typed and handle errors gracefully. Include JSDoc comments explaining each function's purpose.
```

---

### [Agent Prompt 1.3 - Database Schema Migration]

```
Create the complete Supabase database schema for App Factory.

I need a SQL migration file that I can run in the Supabase SQL Editor. This schema supports:
- Multi-tenant organizations
- Client and Developer users
- Projects with intake → spec → build → handoff lifecycle
- Versioned specifications with JSON storage
- Prompt sequences for build choreography
- Quality gates for approval checkpoints

Create `/src/lib/supabase/migrations/001_initial_schema.sql` with:

ENUMS:
- user_role: 'client', 'developer', 'admin'
- project_status: 'intake_in_progress', 'intake_complete', 'spec_review', 'spec_approved', 'build_in_progress', 'build_review', 'revision_requested', 'completed', 'cancelled'
- project_phase: 'intake', 'spec_generation', 'client_approval', 'build_init', 'build_core', 'build_ui', 'build_integration', 'testing', 'deployment', 'handoff'
- spec_status: 'draft', 'pending_approval', 'approved', 'revision_requested', 'superseded'
- prompt_status: 'pending', 'in_progress', 'validating', 'completed', 'failed', 'skipped'
- gate_type: 'client_approval', 'developer_checkpoint', 'automated_validation', 'deployment_readiness'

TABLES (with all columns, constraints, and defaults):
1. organizations - Multi-tenant support
2. users - Extended profile linked to auth.users
3. projects - Central entity with status tracking
4. specs - Versioned specifications with JSON fields (prd, tech_spec, wireframes, assets)
5. prompt_sequences - Build choreography containers
6. prompt_steps - Individual steps in sequences
7. user_state - Tracks user position in flows
8. quality_gates - Approval checkpoints
9. messages - Conversation history and audit trail
10. prompt_templates - Reusable prompt sequences
11. feedback - Client feedback on builds

Include:
- All foreign key relationships with ON DELETE CASCADE where appropriate
- UUID primary keys using gen_random_uuid()
- created_at and updated_at timestamps
- Appropriate indexes for query performance
- JSONB columns with example structure comments

Add at the end:
- Index creation statements
- RLS enable statements for all tables (policies will come next)
```

---

### [Agent Prompt 1.4 - Row Level Security Policies]

```
Create comprehensive Row Level Security (RLS) policies for App Factory.

Create `/src/lib/supabase/migrations/002_rls_policies.sql` with policies that enforce:

ORGANIZATIONS:
- Users can only view their own organization
- Admins can update organization settings

USERS:
- Users can view and update their own profile
- Users can view other users in the same organization

PROJECTS:
- Clients can view/create their own projects
- Developers can view projects assigned to them
- Clients can update their projects (limited fields)
- Developers can update assigned projects (limited fields)

SPECS:
- Clients can view specs for their projects
- Developers can view specs for assigned projects
- Only system (via service role) can create/update specs
- Clients can approve specs (trigger status change)

PROMPT_SEQUENCES & PROMPT_STEPS:
- Developers can view sequences for assigned projects
- Developers can update step status and output
- Clients can view (read-only) for progress tracking

USER_STATE:
- Users can only view/update their own state records

QUALITY_GATES:
- Both client and developer can view gates for their projects
- Appropriate party can resolve gates based on gate_type

MESSAGES:
- Project participants can view messages
- Users can create messages for their projects

FEEDBACK:
- Clients can create and view their feedback
- Developers can view and resolve feedback on assigned projects

Use auth.uid() for user identification and create helper functions where needed:
- is_project_participant(project_id) - Returns true if user is client or developer
- is_project_client(project_id) - Returns true if user is the client
- is_project_developer(project_id) - Returns true if user is the developer

Format each policy with clear comments explaining the business rule.
```

---

### [Agent Prompt 1.5 - Database Helper Functions]

```
Create Supabase database functions for App Factory business logic.

Create `/src/lib/supabase/migrations/003_functions.sql` with:

1. advance_project_phase(p_project_id UUID, p_new_phase project_phase)
   - Updates project.current_phase
   - Updates all user_state records for the project
   - Logs phase transition in messages table
   - Returns void

2. get_project_context(p_project_id UUID)
   - Returns complete JSONB context for AI consumption
   - Includes: project details, approved spec, prompt sequence, completed steps, recent messages, pending feedback
   - Used by AI services to get full context

3. create_project_with_intake(p_client_id UUID, p_title TEXT, p_initial_idea TEXT)
   - Creates new project
   - Creates initial user_state for client
   - Creates placeholder spec (draft)
   - Returns the new project record

4. assign_developer_to_project(p_project_id UUID, p_developer_id UUID)
   - Updates project.developer_id
   - Creates user_state for developer
   - Generates prompt sequence from template (if spec approved)
   - Advances phase to build_init
   - Returns void

5. complete_prompt_step(p_step_id UUID, p_output TEXT, p_output_files JSONB)
   - Updates step status to 'validating'
   - Stores developer output
   - Updates sequence.current_step
   - Checks if phase complete, triggers gate if needed
   - Returns validation_required boolean

6. resolve_quality_gate(p_gate_id UUID, p_passed BOOLEAN, p_notes TEXT, p_user_id UUID)
   - Validates user has permission to resolve this gate
   - Updates gate status
   - If passed, advances project to next phase
   - If failed, sets revision_requested status
   - Returns void

7. calculate_project_progress(p_project_id UUID)
   - Returns JSONB with: percent_complete, current_step, total_steps, estimated_completion, phase_breakdown

Mark all functions as SECURITY DEFINER where they need elevated privileges.
Include appropriate error handling with RAISE EXCEPTION for invalid states.
```

---

### [Agent Prompt 1.6 - Generate TypeScript Types]

```
Generate TypeScript types from the Supabase schema for App Factory.

Create `/src/types/database.types.ts` with complete type definitions matching our schema.

Since we can't run the Supabase CLI directly, manually create types that mirror the schema:

1. Define the Database interface with public schema containing:
   - Tables: All 11 tables with Row, Insert, Update types
   - Enums: All 6 enums as TypeScript union types
   - Functions: Type signatures for all database functions

2. Create `/src/types/index.ts` that re-exports and extends database types:

Export convenient type aliases:
- User, Organization, Project, Spec, PromptSequence, PromptStep, UserState, QualityGate, Message, PromptTemplate, Feedback

Export enum types:
- UserRole, ProjectStatus, ProjectPhase, SpecStatus, PromptStatus, GateType

Create extended types for common use cases:
- ProjectWithSpec - Project joined with latest approved spec
- ProjectWithProgress - Project with calculated progress info
- PromptStepWithContext - Step with injected context variables
- SpecPRD, SpecTechSpec, SpecWireframes, SpecAssets - Typed JSON structures for spec fields

3. Create `/src/types/api.ts` for API request/response types:
- CreateProjectRequest, CreateProjectResponse
- SubmitIntakeRequest, SubmitIntakeResponse
- ApproveSpecRequest, ApproveSpecResponse
- CompleteStepRequest, CompleteStepResponse
- SubmitFeedbackRequest, SubmitFeedbackResponse

Use Zod for runtime validation schemas that match these types.
Include JSDoc comments explaining the purpose of key types.
```

---

### [Agent Prompt 1.7 - Authentication Implementation]

```
Implement complete authentication flow for App Factory using Supabase Auth.

Create the following files:

1. `/src/app/(auth)/login/page.tsx`
   - Email input for magic link login
   - "Send Magic Link" button with loading state
   - Success message after sending link
   - Link to signup page
   - Handle error states gracefully
   - Use shadcn Card, Input, Button, Label components
   - Mobile-responsive design

2. `/src/app/(auth)/signup/page.tsx`
   - Email input
   - Full name input
   - Role selector (Client or Developer) using shadcn Select
   - "Create Account" button sends magic link
   - After signup, create user profile in users table via API route
   - Link to login page

3. `/src/app/(auth)/layout.tsx`
   - Centered layout for auth pages
   - App Factory logo/branding at top
   - Gradient or subtle background
   - Max width container

4. `/src/app/(auth)/callback/route.ts`
   - Handle Supabase auth callback
   - Exchange code for session
   - Check if user profile exists, create if not
   - Redirect to appropriate dashboard based on role

5. `/src/hooks/useAuth.ts`
   - Custom hook wrapping Supabase auth
   - Expose: user, session, loading, signIn, signUp, signOut
   - Handle auth state changes
   - Integrate with Zustand store

6. `/src/store/authStore.ts`
   - Zustand store for auth state
   - Store: user profile (from users table), session, loading, initialized
   - Actions: initialize, setUser, clearUser
   - Persist relevant data

7. `/src/components/layout/AuthProvider.tsx`
   - Client component that initializes auth on mount
   - Listens for auth state changes
   - Updates Zustand store
   - Shows loading skeleton while initializing

Ensure all components handle:
- Loading states with appropriate UI feedback
- Error states with clear error messages
- Redirect logic based on authentication status
```

---

### [Agent Prompt 1.8 - Base Layout Structure]

```
Create the base layout structure for App Factory with role-based dashboards.

1. `/src/app/layout.tsx` - Root layout
   - Import global styles
   - Add Inter font from next/font
   - Wrap with AuthProvider
   - Add Toaster for notifications
   - Basic metadata for SEO

2. `/src/app/(dashboard)/layout.tsx` - Dashboard layout
   - Server component that checks auth
   - Fetch user profile and role
   - Render appropriate sidebar based on role
   - Main content area with header
   - Mobile-responsive with sheet for mobile nav

3. `/src/components/layout/Sidebar.tsx`
   - Collapsible sidebar
   - App Factory logo
   - Navigation items based on user role
   - User avatar and dropdown at bottom
   - Logout option

4. `/src/components/layout/Header.tsx`
   - Page title (dynamic based on route)
   - Breadcrumbs
   - Notification bell (placeholder)
   - User menu

5. `/src/components/layout/ClientNav.tsx` - Navigation for clients
   - My Projects (list of projects)
   - Start New Project (intake)
   - Settings

6. `/src/components/layout/DeveloperNav.tsx` - Navigation for developers
   - Available Projects (unassigned)
   - My Builds (assigned projects)
   - Completed (past projects)
   - Settings

7. `/src/app/(dashboard)/client/page.tsx` - Client dashboard home
   - Welcome message with user name
   - Quick stats: Active Projects, Pending Reviews, Completed
   - Recent project cards
   - "Start New Project" CTA button

8. `/src/app/(dashboard)/developer/page.tsx` - Developer dashboard home
   - Welcome message
   - Quick stats: Active Builds, Pending Steps, Completed
   - Current project progress card
   - Available projects to claim

Use Tailwind for all styling with consistent spacing and color scheme.
Use lucide-react icons throughout.
Ensure mobile-first responsive design.
```

---

### [Agent Prompt 1.9 - Theme and Design System]

```
Establish the design system and theme constants for App Factory.

1. `/src/constants/theme.ts`
   - Color palette extending Tailwind defaults:
     - Primary: Indigo (brand color)
     - Secondary: Slate (neutral)
     - Success: Emerald
     - Warning: Amber
     - Error: Rose
     - Surface colors for cards and backgrounds
   - Spacing scale
   - Border radius scale
   - Shadow definitions
   - Animation durations

2. Update `/tailwind.config.ts`
   - Extend colors with our palette
   - Add custom animations (fadeIn, slideIn, pulse)
   - Configure dark mode (class-based for future)
   - Add custom font sizes if needed

3. `/src/lib/utils/cn.ts`
   - Utility function combining clsx and tailwind-merge
   - Export for use throughout app

4. `/src/components/ui/StatusBadge.tsx`
   - Reusable badge component for project/step status
   - Color-coded based on status type
   - Props: status (from our enums), size ('sm' | 'md' | 'lg')
   - Uses CVA for variants

5. `/src/components/ui/ProgressBar.tsx`
   - Animated progress bar
   - Props: value (0-100), showLabel, size, color
   - Smooth transitions on value change

6. `/src/components/ui/EmptyState.tsx`
   - Reusable empty state component
   - Props: icon, title, description, action (optional button)
   - Centered layout with muted styling

7. `/src/components/ui/LoadingCard.tsx`
   - Skeleton loading card matching project card dimensions
   - Animated shimmer effect

Create a consistent visual language:
- Cards have subtle shadows and rounded corners
- Buttons have clear hover/active states
- Forms have consistent label positioning
- Status indicators are color-coded consistently
```

---

# PHASE 2: THE INTAKE ENGINE

## Goal: Build the AI-powered interview system that transforms client ideas into structured requirements

**Estimated Time:** 10-12 hours  
**Prompts in Phase:** 10

### Validation Step

Before proceeding to Phase 3, verify:

- [ ] New project creation works and stores initial idea
- [ ] Chat interface sends messages and receives AI responses
- [ ] AI responses stream in real-time (not waiting for complete response)
- [ ] Conversation history persists across page refreshes
- [ ] System prompt correctly guides the interview flow
- [ ] User can navigate through all 6 intake stages
- [ ] "APPROVED" command triggers spec lock and phase advancement

---

### [Agent Prompt 2.1 - Intake Store and State Management]

```
Create state management for the Intake Engine using Zustand.

Create `/src/store/intakeStore.ts`:

State shape:
- currentProject: Project | null
- currentSpec: Spec | null
- messages: Message[] (conversation history)
- intakeStage: 'initial' | 'questions' | 'features' | 'screens' | 'design' | 'review'
- extractedData: {
    appType: string | null
    platforms: string[]
    userTypes: UserType[]
    features: Feature[]
    screens: Screen[]
    design: DesignDirection | null
    integrations: string[]
    timeline: string | null
  }
- isLoading: boolean
- isStreaming: boolean
- error: string | null

Actions:
- initializeIntake(projectId: string) - Load existing project and messages
- createNewProject(title: string, initialIdea: string) - Create project and start intake
- sendMessage(content: string) - Send user message, trigger AI response
- appendStreamChunk(chunk: string) - Append streaming response chunk
- finalizeResponse(fullResponse: string, extractedData: Partial<ExtractedData>) - Complete AI response
- updateExtractedData(data: Partial<ExtractedData>) - Update extracted requirements
- advanceStage(stage: IntakeStage) - Move to next interview stage
- approveSpec() - Lock specification and advance project
- reset() - Clear all state

Create `/src/types/intake.ts` with:
- IntakeStage enum
- ExtractedData interface
- UserType, Feature, Screen, DesignDirection interfaces
- IntakeMessage extending base Message type

Ensure the store:
- Persists messages to database on each exchange
- Handles optimistic updates for better UX
- Recovers gracefully from errors
- Provides selectors for common derived state (e.g., canAdvance, progressPercent)
```

---

### [Agent Prompt 2.2 - Claude API Integration]

```
Create the Claude API integration layer for App Factory.

1. `/src/lib/ai/claude.ts` - Core Claude client
   - Initialize Anthropic client with API key
   - Export async function: streamCompletion(messages, systemPrompt, options)
   - Handle streaming responses using the Messages API
   - Support for tool use (for future extraction features)
   - Proper error handling with typed errors
   - Rate limiting awareness

2. `/src/lib/ai/prompts/intake-system.ts` - Intake Engine system prompt
   - Export the complete system prompt from the Master Architecture (Section 2.1)
   - Use template literals for readability
   - Export stage-specific sub-prompts (Stages 1-6)
   - Include helper function to build context-aware prompt

3. `/src/lib/ai/prompts/index.ts` - Prompt registry
   - Central export for all system prompts
   - Type-safe prompt selection

4. `/src/lib/ai/extraction.ts` - Data extraction utilities
   - extractAppType(response: string): AppType | null
   - extractFeatures(response: string): Feature[]
   - extractScreens(response: string): Screen[]
   - parseSpecification(response: string): ParsedSpec
   - Use regex patterns and structured parsing
   - Fallback to AI extraction if patterns fail

5. `/src/app/api/chat/intake/route.ts` - Intake chat API endpoint
   - POST handler for intake messages
   - Validate request body with Zod
   - Authenticate user via Supabase
   - Load project context (previous messages, extracted data)
   - Build conversation history for Claude
   - Stream response back to client
   - On completion, save message to database
   - Extract and update relevant data

Handle these edge cases:
- API key missing or invalid
- Rate limit exceeded (429 response)
- Network timeout
- Invalid response format
- Context window overflow (truncate old messages)
```

---

### [Agent Prompt 2.3 - Streaming Response Handler]

```
Implement streaming response handling for the Intake Engine.

1. `/src/lib/ai/streaming.ts` - Streaming utilities

   Create a ReadableStream wrapper that:
   - Connects to Claude's streaming API
   - Parses Server-Sent Events (SSE)
   - Yields text chunks as they arrive
   - Handles different event types (content_block_delta, message_stop, etc.)
   - Emits completion event with full response

   Export:
   - createStreamingResponse(claudeStream): ReadableStream
   - parseSSEChunk(chunk: string): ParsedChunk

2. Update `/src/app/api/chat/intake/route.ts`:
   - Return streaming Response with proper headers
   - Content-Type: text/event-stream
   - Cache-Control: no-cache
   - Connection: keep-alive
   - Use TransformStream to process Claude output

3. `/src/hooks/useStreamingChat.ts` - Client-side streaming hook

   Custom hook that:
   - Accepts API endpoint and options
   - Manages fetch with AbortController for cancellation
   - Parses incoming SSE stream
   - Updates Zustand store with each chunk
   - Handles connection errors and retries
   - Returns: { sendMessage, cancelStream, isStreaming }

   Implementation details:
   - Use fetch with streaming body reader
   - TextDecoder for chunk processing
   - Debounce store updates for performance
   - Clean up on unmount

4. `/src/lib/utils/sse.ts` - SSE parsing utilities
   - parseSSEMessage(raw: string): { event: string, data: any }
   - formatSSEMessage(event: string, data: any): string
   - Handle multi-line data fields
   - Handle reconnection IDs
```

---

### [Agent Prompt 2.4 - Chat Interface Component]

```
Build the chat interface for the Intake Engine.

Create `/src/components/features/intake/IntakeChat.tsx`:

A full-featured chat interface with:

LAYOUT:
- Full height container (flex-1)
- Messages area with scroll (auto-scroll to bottom on new messages)
- Fixed input area at bottom
- Optional sidebar showing extracted data summary

MESSAGES DISPLAY:
- User messages: Right-aligned, primary color background
- AI messages: Left-aligned, surface color background
- Markdown rendering for AI responses (headers, lists, tables, code blocks)
- Timestamps on hover
- Typing indicator when streaming

MESSAGE RENDERING:
- `/src/components/features/intake/ChatMessage.tsx`
  - Props: message, isStreaming
  - Avatar (user photo or AI icon)
  - Formatted content with react-markdown
  - Copy button for code blocks
  - Smooth fade-in animation

INPUT AREA:
- `/src/components/features/intake/ChatInput.tsx`
  - Multiline textarea (auto-resize)
  - Send button (disabled when empty or streaming)
  - Keyboard shortcut: Enter to send, Shift+Enter for newline
  - Character count indicator
  - "Stop generating" button during streaming

PROGRESS INDICATOR:
- `/src/components/features/intake/IntakeProgress.tsx`
  - Shows current stage (1-6)
  - Stage names with checkmarks for completed
  - Click to review past stages
  - Estimated time remaining

SPECIAL INTERACTIONS:
- Detect "APPROVED" in user message → Show confirmation dialog
- Feature list confirmation → Render interactive checklist
- Screen map review → Render visual screen cards
- Design selection → Render option cards with click to select

Use:
- Zustand store for state
- useStreamingChat hook for API interaction
- Framer Motion for animations
- shadcn components for UI elements
```

---

### [Agent Prompt 2.5 - Intake Page and Flow]

```
Create the main Intake page and manage the interview flow.

1. `/src/app/(dashboard)/client/projects/new/page.tsx` - New Project page

   Server component that:
   - Checks user is authenticated and is a client
   - Renders IntakeContainer client component

2. `/src/components/features/intake/IntakeContainer.tsx` - Main container

   Client component that:
   - Manages the intake flow state
   - Shows initial idea capture form if no project
   - Shows chat interface once project created
   - Handles stage transitions
   - Shows spec review modal at end

   Flow:
   1. IdeaCapture → User enters initial idea + title
   2. Create project via API
   3. Render IntakeChat for interview
   4. On "APPROVED" → Show SpecReview
   5. On confirm → Advance project, redirect to project detail

3. `/src/components/features/intake/IdeaCapture.tsx` - Initial form
   - App name/title input
   - Idea description textarea (5-line min)
   - Optional: Reference URLs input (multiple)
   - Optional: Screenshot upload
   - "Start Building" button
   - Validation: Title required, idea min 50 chars

4. `/src/components/features/intake/SpecReview.tsx` - Final review modal
   - Full-screen modal or slide-over
   - Formatted specification document
   - Sections: Summary, Features, Screens, Design, Tech Stack, Timeline
   - "Request Changes" button → Returns to chat
   - "Approve & Lock Scope" button → Finalizes
   - Downloadable PDF option (future)

5. `/src/app/api/projects/route.ts` - Projects API
   POST: Create new project
   - Validate client user
   - Call create_project_with_intake function
   - Return new project ID

   GET: List user's projects
   - Filter by client_id = current user
   - Include basic spec info
   - Paginate results

6. `/src/app/api/projects/[id]/approve/route.ts` - Approve spec
   POST: Lock specification
   - Validate user is project client
   - Update spec status to 'approved'
   - Advance project phase
   - Return updated project
```

---

### [Agent Prompt 2.6 - Message Persistence]

```
Implement message persistence for the Intake Engine.

1. `/src/app/api/messages/route.ts` - Messages API

   POST: Save message
   - Validate user is project participant
   - Save message to messages table
   - Include phase and metadata
   - Return saved message with ID

   GET: Load conversation history
   - Filter by project_id
   - Optional: filter by phase
   - Order by created_at ASC
   - Paginate with cursor for long conversations

2. Update `/src/store/intakeStore.ts`:

   Add persistence layer:
   - loadMessages(projectId) - Fetch from API on init
   - persistMessage(message) - Save after each exchange
   - Use optimistic updates: Add to state immediately, save in background
   - Handle save failures: Mark message as "failed", allow retry

3. `/src/hooks/useMessages.ts` - Messages data fetching hook

   Using React Query:
   - useMessages(projectId) - Fetch and cache messages
   - useSendMessage() - Mutation for sending messages
   - Automatic refetch on window focus
   - Optimistic updates for instant feedback
   - Error handling with rollback

4. `/src/lib/supabase/messages.ts` - Message data layer

   Functions:
   - getProjectMessages(projectId, options)
   - createMessage(message)
   - getMessageCount(projectId)

   Ensure:
   - RLS policies enforced
   - Proper typing with database types
   - Efficient queries with appropriate indexes
```

---

### [Agent Prompt 2.7 - Context Injection System]

```
Build the context injection system that enriches AI prompts with project data.

1. `/src/lib/ai/context.ts` - Context builder

   Export function buildIntakeContext(projectId: string):
   - Fetch project details
   - Fetch all messages in conversation
   - Fetch current extracted data from user_state
   - Determine current intake stage
   - Calculate what questions have been answered
   - Return structured context object:
     {
       project: { id, title, initialIdea, createdAt },
       conversation: Message[],
       extractedData: ExtractedData,
       currentStage: IntakeStage,
       stageprogress: { answered: string[], pending: string[] },
       metadata: { messageCount, sessionDuration }
     }

2. `/src/lib/ai/prompts/context-formatter.ts` - Format context for prompts

   Export function formatContextForClaude(context: IntakeContext):
   - Convert to XML-like structure Claude expects
   - Include only relevant prior messages (last 20)
   - Summarize older conversation if exists
   - Format extracted data as bullet points
   - Return string to prepend to system prompt

3. Update `/src/app/api/chat/intake/route.ts`:
   - Load full context before each AI call
   - Inject formatted context into system prompt
   - Select appropriate stage sub-prompt
   - Pass complete message history to Claude

4. `/src/lib/ai/extraction/stage-detector.ts` - Automatic stage detection

   Analyze AI response to determine:
   - What stage we're in based on content
   - What data was extracted (features, screens, etc.)
   - Whether stage is complete
   - What the next action should be

   Use patterns:
   - "here's the feature breakdown" → features stage
   - "here's every screen" → screens stage
   - "READY FOR APPROVAL" → review stage

   Return: { detectedStage, extractedItems, isStageComplete, nextAction }
```

---

### [Agent Prompt 2.8 - Extracted Data Display]

```
Create components to display and edit extracted data during intake.

1. `/src/components/features/intake/ExtractedFeatures.tsx`
   - Display feature list in card format
   - Priority badges (P0, P1, P2)
   - Checkboxes to confirm/reject features
   - Click to expand description
   - Drag to reorder (future)
   - "Add Feature" button for manual additions

2. `/src/components/features/intake/ExtractedScreens.tsx`
   - Visual screen cards in grid
   - Screen name and purpose
   - Navigation arrows showing flow
   - Click to expand full details
   - Mini wireframe placeholder (future)

3. `/src/components/features/intake/DesignPicker.tsx`
   - 3 design direction cards
   - Color swatch preview
   - Style keywords
   - Reference app mentions
   - Radio selection with visual highlight
   - Selected state clearly indicated

4. `/src/components/features/intake/IntakeSidebar.tsx`
   - Collapsible sidebar for desktop
   - Sheet for mobile (toggle button)
   - Shows current extraction state:
     - App type badge
     - Platform badges
     - Feature count
     - Screen count
     - Design direction preview
   - Progress through stages
   - "View Full Spec" button

5. Update `/src/components/features/intake/IntakeChat.tsx`:
   - Detect when AI presents structured content
   - Inject interactive components inline:
     - Feature list → ExtractedFeatures
     - Screen map → ExtractedScreens
     - Design options → DesignPicker
   - User interactions update store and inform next AI message

6. `/src/lib/ai/extraction/inline-components.ts`
   - detectInlineComponent(response: string): ComponentType | null
   - parseFeatureList(response: string): Feature[]
   - parseScreenMap(response: string): Screen[]
   - parseDesignOptions(response: string): DesignOption[]
```

---

### [Agent Prompt 2.9 - Spec Generation Logic]

```
Implement the specification generation logic that transforms intake data into structured specs.

1. `/src/lib/ai/prompts/spec-generator.ts` - Spec generation prompt

   System prompt that:
   - Takes complete extracted data as input
   - Generates structured JSON spec matching our schema:
     - prd: { summary, problem_statement, target_users, features[], out_of_scope[], success_metrics[] }
     - tech_spec: { platform, framework, backend, auth_methods[], third_party_apis[], data_models[], architecture_notes }
     - wireframes: { screens[], user_flows[] }
     - assets: { colors, fonts, icons, brand_guidelines }
   - Outputs valid JSON (no markdown)

2. `/src/app/api/projects/[id]/generate-spec/route.ts` - Spec generation endpoint

   POST handler that:
   - Validates user is project client
   - Fetches project and user_state.extracted_data
   - Calls Claude with spec-generator prompt
   - Parses JSON response
   - Validates spec structure with Zod
   - Saves to specs table with version
   - Updates project status to 'spec_review'
   - Returns generated spec

3. `/src/lib/ai/spec-validator.ts` - Spec validation

   Validate generated specs:
   - All required fields present
   - Features have acceptance criteria
   - Screens have valid navigation references
   - Colors are valid hex codes
   - Data models have required 'id' field

   Return: { valid: boolean, errors: ValidationError[] }

4. `/src/lib/specs/defaults.ts` - Default spec values

   Provide sensible defaults:
   - Default tech stack recommendations by app type
   - Default color palettes by design direction
   - Standard screen templates (auth, settings, etc.)
   - Common data model patterns

5. Update spec generation flow:
   - Show loading state during generation (15-30 seconds)
   - Display spec preview when complete
   - Allow client to request regeneration with feedback
   - Track spec versions (v1, v2, etc.)
```

---

### [Agent Prompt 2.10 - Intake Error Handling]

```
Implement comprehensive error handling for the Intake Engine.

1. `/src/lib/errors/intake-errors.ts` - Error definitions

   Custom error classes:
   - IntakeError (base class)
   - APIConnectionError - Claude API unreachable
   - RateLimitError - Too many requests
   - ContextOverflowError - Conversation too long
   - ExtractionError - Failed to parse AI response
   - ValidationError - Invalid user input
   - PersistenceError - Database save failed

   Each error has:
   - code (string identifier)
   - message (user-friendly)
   - details (debug info)
   - recoverable (boolean)
   - suggestedAction (what user should do)

2. `/src/components/features/intake/IntakeErrorBoundary.tsx`
   - Wrap IntakeContainer
   - Catch rendering errors
   - Show friendly error UI with retry button
   - Log errors to console (future: to service)

3. `/src/components/features/intake/ChatError.tsx`
   - Inline error display for chat
   - Different styles for different error types
   - "Retry" button for recoverable errors
   - "Contact Support" for non-recoverable
   - Dismiss button

4. Update `/src/hooks/useStreamingChat.ts`:
   - Catch and classify errors
   - Implement automatic retry (max 3 attempts)
   - Exponential backoff for rate limits
   - Network error detection and recovery
   - Timeout handling (60 second max)

5. Update `/src/store/intakeStore.ts`:
   - error state with typed error object
   - setError, clearError actions
   - Persist errors for debugging
   - Recover from partial failures

6. `/src/app/api/chat/intake/route.ts` error handling:
   - Return appropriate HTTP status codes
   - Include error code and message in response
   - Log detailed errors server-side
   - Never expose sensitive info to client

7. Add rate limiting:
   - Track requests per user per minute
   - Show warning when approaching limit
   - Graceful degradation with queue
```

---

# PHASE 3: SPEC GENERATION & DATA MODELING

## Goal: Convert chat data into structured JSON specs, store properly, implement approval flow

**Estimated Time:** 6-8 hours  
**Prompts in Phase:** 7

### Validation Step

Before proceeding to Phase 4, verify:

- [ ] Generated specs contain all required JSON fields
- [ ] Spec versions are properly tracked (v1, v2, etc.)
- [ ] Client can view formatted spec document
- [ ] Approval flow updates spec status and project phase
- [ ] Revision requests are captured with feedback
- [ ] RLS prevents unauthorized spec access

---

### [Agent Prompt 3.1 - Spec Data Layer]

```
Create the data layer for specification management.

1. `/src/lib/supabase/specs.ts` - Spec data operations

   Functions:
   - getProjectSpec(projectId: string, version?: number)
     Returns latest approved spec, or specific version

   - getSpecVersions(projectId: string)
     Returns all spec versions with metadata

   - createSpec(projectId: string, specData: SpecInput)
     Creates new spec version, returns created record

   - updateSpecStatus(specId: string, status: SpecStatus, userId: string, reason?: string)
     Updates status, tracks who/when/why

   - getSpecForApproval(specId: string)
     Returns spec with related project data for review

   All functions:
   - Use proper TypeScript types from database.types.ts
   - Handle errors and return typed results
   - Respect RLS policies

2. `/src/types/spec.ts` - Spec-specific types

   Detailed types for JSON fields:

   interface SpecPRD {
     summary: string
     problem_statement: string
     target_users: string[]
     features: SpecFeature[]
     out_of_scope: string[]
     success_metrics: SuccessMetric[]
   }

   interface SpecFeature {
     id: string
     name: string
     description: string
     priority: 'p0' | 'p1' | 'p2'
     acceptance_criteria: string[]
     screens: string[]
   }

   interface SpecTechSpec {
     platform: 'ios' | 'android' | 'both' | 'web'
     framework: 'expo' | 'react_native' | 'nextjs' | 'flutter'
     backend: 'supabase' | 'firebase' | 'custom'
     auth_methods: string[]
     third_party_apis: APIIntegration[]
     data_models: DataModel[]
     architecture_notes: string
   }

   interface SpecWireframes {
     screens: SpecScreen[]
     user_flows: UserFlow[]
   }

   interface SpecAssets {
     colors: ColorPalette
     fonts: FontConfig
     icons: 'lucide' | 'heroicons' | 'custom'
     logo_url?: string
     brand_guidelines?: string
   }

   Export Zod schemas matching each interface for validation.

3. `/src/hooks/useSpec.ts` - Spec data hooks

   Using React Query:
   - useSpec(projectId) - Fetch current spec
   - useSpecVersions(projectId) - Fetch version history
   - useCreateSpec() - Mutation for creating specs
   - useApproveSpec() - Mutation for approval
```

---

### [Agent Prompt 3.2 - Spec Document Renderer]

```
Create components to render specifications as formatted documents.

1. `/src/components/features/specs/SpecDocument.tsx` - Main document renderer

   Props:
   - spec: Spec (full spec record)
   - mode: 'full' | 'summary' | 'print'
   - onApprove?: () => void
   - onRequestChanges?: (feedback: string) => void

   Renders professional document with:
   - Header with app name, version, date
   - Executive summary section
   - Problem & Solution section
   - Target Users section
   - Feature list (with priority grouping)
   - Screen map (visual grid)
   - Design direction (color swatches, style)
   - Technical approach (stack, architecture)
   - Out of Scope section
   - Timeline estimate
   - Footer with approval buttons

2. `/src/components/features/specs/FeatureTable.tsx`
   - Sortable table of features
   - Priority badges with colors
   - Expandable rows for acceptance criteria
   - Grouped by priority (P0, P1, P2)

3. `/src/components/features/specs/ScreenGrid.tsx`
   - Visual grid of screens
   - Card for each screen with:
     - Name and purpose
     - Key elements list
     - Navigation arrows
     - Click to expand details
   - Grouped by flow (onboarding, main, settings)

4. `/src/components/features/specs/TechStackCard.tsx`
   - Visual representation of tech stack
   - Platform icons (iOS, Android, Web)
   - Framework logo
   - Backend badge
   - Auth method icons
   - Integration list

5. `/src/components/features/specs/ColorPalette.tsx`
   - Visual color swatches
   - Hex codes displayed
   - Color names/purposes
   - Copy hex on click

6. `/src/components/features/specs/SpecVersionBanner.tsx`
   - Shows current version number
   - Dropdown to view previous versions
   - Status badge (draft, pending, approved)
   - Timestamp of last update
```

---

### [Agent Prompt 3.3 - Spec Approval Flow]

```
Implement the specification approval flow with quality gate integration.

1. `/src/app/(dashboard)/client/projects/[id]/spec/page.tsx` - Spec review page

   Server component:
   - Fetch project and current spec
   - Verify user is project client
   - Render SpecReviewContainer

2. `/src/components/features/specs/SpecReviewContainer.tsx` - Client component

   Manages:
   - Spec display with SpecDocument
   - Approval confirmation dialog
   - Change request form
   - Version history sidebar

   States:
   - viewing: Just viewing spec
   - approving: Confirmation dialog open
   - requesting_changes: Feedback form open
   - processing: API call in progress

3. `/src/components/features/specs/ApprovalDialog.tsx`
   - Confirmation modal
   - Checklist of what approval means:
     - [ ] I've reviewed all features
     - [ ] I understand what's out of scope
     - [ ] I accept the timeline estimate
   - All checkboxes required for approval
   - "Lock Scope & Start Build" button

4. `/src/components/features/specs/ChangeRequestForm.tsx`
   - Textarea for feedback
   - Category checkboxes (features, screens, design, technical, timeline)
   - Severity selector (minor tweaks, significant changes)
   - Submit creates revision request

5. `/src/app/api/projects/[id]/spec/approve/route.ts`

   POST handler:
   - Validate user is project client
   - Validate project in 'spec_review' status
   - Update spec status to 'approved'
   - Record approval (who, when)
   - Create G2 quality gate record (passed)
   - Advance project phase to 'client_approval'
   - Notify via realtime (future)
   - Return updated project/spec

6. `/src/app/api/projects/[id]/spec/revise/route.ts`

   POST handler:
   - Validate user is project client
   - Record revision request with feedback
   - Update spec status to 'revision_requested'
   - Create new spec version (copy of current)
   - Return to spec_generation phase
   - AI will regenerate considering feedback
```

---

### [Agent Prompt 3.4 - Quality Gate: Spec Approval (G2)]

```
Implement the G2 Quality Gate for spec approval.

1. `/src/lib/supabase/quality-gates.ts` - Gate data operations

   Functions:
   - createGate(projectId, gateType, gateName, phase, checklist)
   - getProjectGates(projectId)
   - getPendingGate(projectId)
   - resolveGate(gateId, passed, notes, userId, responses)

2. `/src/components/features/gates/QualityGate.tsx` - Gate UI component

   Props:
   - gate: QualityGate record
   - onResolve: (passed: boolean, notes: string, responses: ChecklistResponse[]) => void

   Renders:
   - Gate name and type badge
   - Phase indicator
   - Checklist with interactive checkboxes
   - Notes textarea
   - Pass/Fail buttons

3. Update spec approval to create/resolve G2 gate:

   When spec generated:
   - Create G2 gate with checklist:
     - [ ] All features reviewed and prioritized correctly
     - [ ] All screens accounted for
     - [ ] Design direction selected
     - [ ] Technical approach acceptable
     - [ ] Out of scope items acknowledged
     - [ ] Timeline estimate accepted

   When client approves:
   - Resolve G2 gate as passed
   - Record checklist responses

   When client requests changes:
   - Resolve G2 gate as failed
   - Record revision feedback

4. `/src/hooks/useQualityGates.ts`
   - useProjectGates(projectId) - Fetch all gates
   - usePendingGate(projectId) - Fetch active gate
   - useResolveGate() - Mutation for resolution
```

---

### [Agent Prompt 3.5 - Spec Version Management]

```
Implement specification versioning for revision tracking.

1. Update `/src/lib/supabase/specs.ts`:

   Add functions:
   - createSpecVersion(projectId: string, baseSpec: Spec, changes?: Partial<SpecData>)
     Creates new version, copies data from base, applies changes
     Marks previous version as 'superseded'
     Returns new spec with incremented version number

   - compareSpecVersions(specId1: string, specId2: string)
     Returns diff object showing what changed between versions

   - revertToVersion(projectId: string, version: number)
     Creates new version copying from specified version

2. `/src/components/features/specs/VersionHistory.tsx`
   - Sidebar or modal showing all versions
   - Timeline view with version numbers
   - Status badges for each version
   - Click to view that version
   - Compare button between versions

3. `/src/components/features/specs/SpecDiff.tsx`
   - Side-by-side comparison view
   - Highlights added/removed/changed items
   - Features: Show added/removed features
   - Screens: Show added/removed screens
   - Design: Show color changes
   - Collapsible sections

4. `/src/app/(dashboard)/client/projects/[id]/spec/history/page.tsx`
   - Full version history page
   - VersionHistory component
   - Select two versions to compare
   - Shows SpecDiff for selected pair

5. Update spec generation for revisions:
   - When revision requested, pass feedback to AI
   - AI generates updated spec considering feedback
   - Create new version (not overwrite)
   - Track what changed for review
```

---

### [Agent Prompt 3.6 - Project Context Aggregation]

```
Build the project context aggregation system for developer handoff.

1. `/src/lib/project-context.ts` - Context aggregator

   async function getFullProjectContext(projectId: string): ProjectContext

   Aggregates:
   - Project record with all timestamps
   - Approved spec (latest)
   - All spec versions for history
   - Complete message history
   - Client user profile
   - Current phase and status
   - Quality gates and their status
   - Any pending feedback

   Returns typed ProjectContext object

2. `/src/lib/project-context-formatter.ts` - Format for different consumers

   formatForDeveloperView(context: ProjectContext): DeveloperContext
   - Focus on spec, requirements, technical details
   - Hide client personal info beyond name
   - Include acceptance criteria prominently

   formatForAIContext(context: ProjectContext): string
   - XML-formatted for Claude consumption
   - Summarize long conversations
   - Include all technical decisions

   formatForClientView(context: ProjectContext): ClientContext
   - Focus on progress, status, next actions
   - Hide developer implementation details
   - Include timeline and estimates

3. `/src/app/api/projects/[id]/context/route.ts`

   GET handler:
   - Authenticate user
   - Determine user role (client or developer)
   - Fetch full context
   - Format appropriately for role
   - Return context

4. `/src/hooks/useProjectContext.ts`
   - useProjectContext(projectId) - Fetch formatted context
   - Auto-refresh on realtime events (future)
   - Cache with React Query
```

---

### [Agent Prompt 3.7 - Spec Export and Sharing]

```
Implement spec export and sharing functionality.

1. `/src/lib/specs/export.ts` - Export utilities

   exportToMarkdown(spec: Spec): string
   - Generate clean Markdown document
   - All sections with proper headers
   - Tables for features and screens
   - Code blocks for technical details

   exportToJSON(spec: Spec): string
   - Pretty-printed JSON
   - Full spec data structure
   - Ready for programmatic use

   exportToPDF(spec: Spec): Promise<Blob>
   - Use @react-pdf/renderer or similar
   - Professional document styling
   - Include color swatches as images
   - Page breaks between sections

2. `/src/components/features/specs/ExportMenu.tsx`
   - Dropdown with export options
   - Markdown download
   - JSON download
   - PDF download (with loading state)
   - Copy link (shareable view)

3. `/src/app/api/specs/[id]/export/route.ts`

   GET handler with query param for format:
   - ?format=markdown → Returns .md file
   - ?format=json → Returns .json file
   - ?format=pdf → Returns .pdf file

   Set appropriate Content-Type and Content-Disposition headers

4. `/src/app/(public)/specs/[shareId]/page.tsx` - Shareable spec view
   - Public page (no auth required)
   - Read-only spec document
   - Watermark: "App Factory Specification"
   - Limited to approved specs only
   - Share links expire after 30 days

5. `/src/app/api/specs/[id]/share/route.ts`

   POST: Generate share link
   - Create share token with expiry
   - Store in database
   - Return shareable URL

   DELETE: Revoke share link
   - Invalidate token
```

---

# PHASE 4: DEVELOPER WORKSPACE

## Goal: Build the developer-side interface for viewing projects and executing build prompts

**Estimated Time:** 10-12 hours  
**Prompts in Phase:** 11

### Validation Step

Before proceeding to Phase 5, verify:

- [ ] Developer dashboard shows available and assigned projects
- [ ] Project detail view shows complete spec and context
- [ ] Prompt sequence viewer displays all steps with status
- [ ] Developer can mark steps as complete with output
- [ ] Validation rules are checked (at least manually shown)
- [ ] Progress updates are reflected in UI
- [ ] Time tracking logs developer activity

---

### [Agent Prompt 4.1 - Developer Store and State]

```
Create state management for the Developer Workspace.

Create `/src/store/developerStore.ts`:

State shape:
- availableProjects: ProjectSummary[] (projects seeking developers)
- assignedProjects: ProjectWithProgress[] (developer's active projects)
- currentProject: ProjectWithFullContext | null
- currentSequence: PromptSequenceWithSteps | null
- currentStep: PromptStepWithContext | null
- stepOutput: string (developer's work output)
- isValidating: boolean
- validationResult: ValidationResult | null
- timeTracking: { stepId: string, startTime: Date } | null

Actions:
- loadAvailableProjects() - Fetch unassigned projects
- loadAssignedProjects() - Fetch developer's projects
- loadProject(projectId) - Load full project context
- claimProject(projectId) - Assign self to project
- startStep(stepId) - Begin working on a step, start timer
- updateStepOutput(output) - Update work in progress
- submitStep(stepId, output, files) - Submit for validation
- handleValidationResult(result) - Process validation response
- pauseWork() - Stop timer, save progress
- resumeWork(stepId) - Resume timer from saved state

Create `/src/types/developer.ts`:
- ProjectSummary - Minimal project info for listings
- ProjectWithProgress - Project + progress calculation
- ProjectWithFullContext - Complete context for active work
- PromptSequenceWithSteps - Sequence with all step data
- PromptStepWithContext - Step with injected variables
- ValidationResult - { passed, checks[], aiAssessment }
- TimeEntry - { stepId, duration, date }
```

---

### [Agent Prompt 4.2 - Developer Dashboard]

```
Build the developer dashboard home page.

1. `/src/app/(dashboard)/developer/page.tsx` - Dashboard home

   Server component:
   - Fetch assigned projects count
   - Fetch available projects count
   - Fetch recent activity
   - Render DeveloperDashboard client component

2. `/src/components/features/developer/DeveloperDashboard.tsx`

   Layout:
   - Welcome section with name
   - Quick stats row: Active Builds, Steps Today, Completed This Week
   - Two-column layout on desktop

   Left column:
   - "Continue Working" card (current project if any)
   - Progress bar and next step preview
   - "Resume" button

   Right column:
   - "Available Projects" mini-list (3 items)
   - "View All" link
   - Quick claim buttons

3. `/src/components/features/developer/CurrentProjectCard.tsx`
   - Large card for active project
   - Project title and client name
   - Overall progress bar
   - Current step title and description
   - Time spent today
   - "Open Workspace" button

4. `/src/components/features/developer/AvailableProjectCard.tsx`
   - Compact card for project listings
   - Title, app type, platform badges
   - Feature count, screen count
   - Estimated hours
   - "View Details" and "Claim" buttons

5. `/src/components/features/developer/StatsRow.tsx`
   - Three stat cards in a row
   - Icon, number, label
   - Subtle animation on load
   - Click to drill down (future)
```

---

### [Agent Prompt 4.3 - Available Projects List]

```
Create the available projects listing for developers.

1. `/src/app/(dashboard)/developer/available/page.tsx`

   Server component:
   - Fetch projects with status 'spec_approved' and no developer_id
   - Include spec summary for each
   - Render AvailableProjectsList

2. `/src/components/features/developer/AvailableProjectsList.tsx`

   Features:
   - Search/filter bar
   - Sort options (newest, estimated hours, complexity)
   - Filter by: platform, app type, estimated hours range
   - Grid of AvailableProjectCard components
   - Pagination or infinite scroll
   - Empty state if no projects

3. `/src/components/features/developer/ProjectFilters.tsx`
   - Platform checkboxes (iOS, Android, Web)
   - App type dropdown (SaaS, Marketplace, Social, etc.)
   - Hours range slider (1-40+)
   - Reset filters button

4. `/src/app/(dashboard)/developer/available/[id]/page.tsx` - Project preview

   Full project preview before claiming:
   - Read-only spec document
   - Feature list and complexity
   - Estimated hours breakdown
   - Required skills/technologies
   - "Claim This Project" button
   - Back button to list

5. `/src/app/api/projects/[id]/claim/route.ts`

   POST handler:
   - Validate user is developer
   - Validate project is available (no developer_id)
   - Assign developer_id to current user
   - Create G3 quality gate (Build Kickoff)
   - Generate prompt sequence from template
   - Advance phase to 'build_init'
   - Return updated project

6. `/src/components/features/developer/ClaimConfirmation.tsx`
   - Modal confirming claim
   - Checklist developer must acknowledge:
     - [ ] I have reviewed the specification
     - [ ] I have the required skills
     - [ ] I can commit to the timeline
   - "Start Building" button
```

---

### [Agent Prompt 4.4 - Prompt Sequence Generator]

```
Implement the prompt sequence generator that creates build steps from specs.

1. `/src/lib/prompts/sequence-generator.ts`

   Main function:
   generatePromptSequence(spec: Spec, templateId?: string): PromptStep[]

   Logic:
   - Select template based on spec.tech_spec (platform, framework)
   - Load template from prompt_templates table
   - Process each template step:
     - Inject spec variables ({{app_name}}, {{primary_color}}, etc.)
     - Resolve context requirements
     - Customize validation rules for this project
   - Add project-specific steps for custom features
   - Calculate estimated times
   - Return array of step definitions

2. `/src/lib/prompts/template-processor.ts`

   processTemplate(template: string, variables: Record<string, any>): string
   - Handlebars-like variable replacement
   - Support for conditionals: {{#if has_auth}}...{{/if}}
   - Support for loops: {{#each features}}...{{/each}}
   - Escape special characters properly

3. `/src/lib/prompts/context-resolver.ts`

   resolveContextRequirements(
     requirements: ContextRequirement[],
     spec: Spec,
     completedSteps: PromptStep[]
   ): Record<string, any>

   Resolves context like:
   - spec.tech_spec.framework → "expo"
   - step.3.output.file_structure → actual output from step 3
   - spec.assets.colors → full color palette object

4. `/src/lib/supabase/prompt-sequences.ts`

   Functions:
   - createSequence(projectId, steps)
   - getProjectSequence(projectId)
   - getSequenceWithSteps(sequenceId)
   - updateSequenceProgress(sequenceId, currentStep)

5. Update `/src/app/api/projects/[id]/claim/route.ts`:
   - After claiming, generate prompt sequence
   - Save sequence and all steps to database
   - Return sequence ID with project
```

---

### [Agent Prompt 4.5 - Build Workspace Interface]

```
Create the main build workspace where developers execute prompts.

1. `/src/app/(dashboard)/developer/builds/[id]/page.tsx`

   Server component:
   - Fetch project with full context
   - Fetch prompt sequence with steps
   - Verify developer is assigned
   - Render BuildWorkspace

2. `/src/components/features/developer/BuildWorkspace.tsx`

   Three-column layout:

   LEFT SIDEBAR (collapsible):
   - Project info card
   - Phase progress indicator
   - Step list (scrollable)
   - Client contact (name only)

   CENTER (main area):
   - Current step content
   - Step prompt (formatted markdown)
   - Output editor
   - Validation status
   - Action buttons

   RIGHT SIDEBAR (collapsible):
   - Spec quick reference
   - Context variables for this step
   - Previous step outputs
   - Help/documentation links

3. `/src/components/features/developer/StepList.tsx`
   - Vertical list of all steps
   - Status icons (pending, current, completed, failed)
   - Step numbers and titles
   - Current step highlighted
   - Click to navigate (completed steps only)
   - Phase separators

4. `/src/components/features/developer/StepContent.tsx`
   - Step title and phase badge
   - Estimated time
   - Prompt text with markdown formatting
   - Code blocks with syntax highlighting
   - Copy button for commands
   - Expandable context variables section
```

---

### [Agent Prompt 4.6 - Step Execution Interface]

```
Build the step execution interface where developers submit their work.

1. `/src/components/features/developer/StepExecutor.tsx`

   Props:
   - step: PromptStepWithContext
   - onSubmit: (output: string, files: FileOutput[]) => void
   - onSaveDraft: (output: string) => void

   Features:
   - Large textarea for developer output
   - Syntax highlighting for code
   - File attachment area
   - "Save Draft" button (auto-save every 30s)
   - "Submit for Validation" button
   - Timer showing time spent on step

2. `/src/components/features/developer/OutputEditor.tsx`
   - Monaco Editor or CodeMirror integration
   - Multiple tabs for different files
   - Language detection from file extension
   - Diff view for comparing with expected
   - Paste button to quickly add output
   - Template insertion for common patterns

3. `/src/components/features/developer/FileAttachments.tsx`
   - List attached files
   - Add file button
   - File name, type, size display
   - Remove button
   - Preview for images
   - Note: Files stored as references, not content

4. `/src/components/features/developer/StepTimer.tsx`
   - Shows elapsed time on current step
   - Compares to estimated time
   - Visual indicator if over estimate
   - Pause/Resume toggle
   - Total time for project

5. `/src/components/features/developer/ValidationChecklist.tsx`
   - Shows validation rules for current step
   - Required files list
   - Required patterns list
   - Forbidden patterns list
   - Manual checks list
   - Developer can self-check before submit
```

---

### [Agent Prompt 4.7 - Step Validation System]

```
Implement the step validation system that checks developer output.

1. `/src/lib/validation/step-validator.ts`

   Main function:
   validateStepOutput(
     step: PromptStep,
     output: string,
     files: FileOutput[]
   ): ValidationResult

   Checks:
   - Required files exist in output/files
   - Required patterns found in output
   - Forbidden patterns not present
   - File count matches expectations

   Returns:
   {
     passed: boolean,
     checks: [
       { name: "package.json exists", passed: true },
       { name: "Has export default", passed: true },
       { name: "No console.log", passed: false, message: "Found on line 42" }
     ],
     autoChecksPass: boolean,
     manualChecksRequired: string[]
   }

2. `/src/lib/validation/pattern-matcher.ts`
   - matchPattern(content: string, pattern: string): boolean
   - findPatternLocations(content: string, pattern: string): Location[]
   - Support regex patterns
   - Support file path patterns (glob-like)

3. `/src/app/api/prompts/[stepId]/validate/route.ts`

   POST handler:
   - Validate developer owns project
   - Run validation checks
   - If manual checks required, mark as 'validating'
   - If all auto checks pass and no manual, mark 'completed'
   - If auto checks fail, mark 'failed'
   - Update step record with results
   - Advance sequence if appropriate
   - Return validation result

4. `/src/components/features/developer/ValidationResult.tsx`
   - Shows validation outcome
   - Green checkmarks for passed checks
   - Red X for failed checks with details
   - Yellow for manual checks pending
   - "Fix and Resubmit" button for failures
   - "Confirm Manual Checks" for pending
```

---

### [Agent Prompt 4.8 - AI-Assisted Validation]

```
Add AI-assisted validation for more nuanced output checking.

1. `/src/lib/ai/prompts/validation-prompt.ts`

   System prompt for AI validator:
   - Receives step prompt and expected outcome
   - Receives developer output
   - Assesses:
     - Does output fulfill the prompt requirements?
     - Is code syntactically correct?
     - Are best practices followed?
     - Any potential issues or improvements?
   - Returns structured assessment

2. `/src/lib/validation/ai-validator.ts`

   async function aiValidateStep(
     step: PromptStep,
     output: string
   ): Promise<AIAssessment>

   AIAssessment: {
     overallPass: boolean,
     confidence: number (0-1),
     assessment: string (brief explanation),
     suggestions: string[] (improvement ideas),
     concerns: string[] (potential issues)
   }

3. Update `/src/app/api/prompts/[stepId]/validate/route.ts`:
   - After automated checks, run AI validation
   - Include AI assessment in result
   - Weight AI assessment in pass/fail decision
   - Store AI assessment for review

4. `/src/components/features/developer/AIAssessment.tsx`
   - Card showing AI validation results
   - Overall assessment with confidence indicator
   - Expandable suggestions list
   - Expandable concerns list
   - "AI Review" badge indicating this is AI-generated
   - Note that AI assessment is advisory

5. Handle AI validation failures gracefully:
   - Timeout after 30 seconds
   - Fallback to manual validation
   - Don't block step completion on AI issues
```

---

### [Agent Prompt 4.9 - Step Navigation and Progress]

```
Implement step navigation and progress tracking.

1. `/src/lib/supabase/prompt-steps.ts`

   Functions:
   - getStep(stepId)
   - getStepWithContext(stepId) - Includes resolved context
   - updateStepStatus(stepId, status, output?, validationResult?)
   - getNextPendingStep(sequenceId)
   - getStepsByPhase(sequenceId, phase)
   - calculateSequenceProgress(sequenceId)

2. Update `/src/store/developerStore.ts`:

   Add navigation actions:
   - goToStep(stepNumber) - Navigate to specific step
   - goToNextStep() - Advance to next pending
   - goToPreviousStep() - Go back to review
   - canNavigateForward: boolean (completed current)
   - canNavigateBackward: boolean (not on first)

3. `/src/components/features/developer/StepNavigation.tsx`
   - Previous/Next buttons
   - Step counter (Step 5 of 24)
   - Keyboard shortcuts (Ctrl+Left/Right)
   - Disabled states when can't navigate

4. `/src/components/features/developer/PhaseProgress.tsx`
   - Visual phase indicator
   - Shows all phases with status
   - Current phase highlighted
   - Completed phases with checkmarks
   - Click to filter steps by phase

5. `/src/components/features/developer/ProgressSummary.tsx`
   - Overall progress percentage
   - Steps completed / total
   - Estimated time remaining
   - Time spent vs estimated
   - Phase breakdown chart
```

---

### [Agent Prompt 4.10 - Context Reference Panel]

```
Build the context reference panel for quick spec access during building.

1. `/src/components/features/developer/ContextPanel.tsx`

   Collapsible right panel with tabs:
   - Variables: Current step's context variables
   - Spec: Quick reference to spec sections
   - Previous: Output from previous steps
   - Assets: Colors, fonts, design tokens

2. `/src/components/features/developer/VariablesTab.tsx`
   - List of injected variables for current step
   - Variable name, source, value
   - Click to copy value
   - Search/filter variables
   - Expand objects/arrays

3. `/src/components/features/developer/SpecReferenceTab.tsx`
   - Collapsible sections:
     - Features (with acceptance criteria)
     - Screens (with element lists)
     - Data Models (with field types)
     - Design (colors, fonts)
     - Auth Methods
   - Search across spec
   - Click to expand details
   - "Open Full Spec" link

4. `/src/components/features/developer/PreviousOutputsTab.tsx`
   - Accordion of completed steps
   - Show output preview (first 200 chars)
   - Expand to see full output
   - Copy button
   - Reference notation (e.g., "{{step.3.output}}")

5. `/src/components/features/developer/AssetsTab.tsx`
   - Color palette with swatches
   - Click swatch to copy hex
   - Font names with preview
   - Icon set reference
   - Asset URLs if any
```

---

### [Agent Prompt 4.11 - Developer Time Tracking]

```
Implement time tracking for developer productivity insights.

1. `/src/lib/supabase/time-tracking.ts`

   Create time_entries table (add to schema):
   - id, developer_id, project_id, step_id
   - start_time, end_time, duration_minutes
   - notes, created_at

   Functions:
   - startTimeEntry(developerId, projectId, stepId)
   - endTimeEntry(entryId, notes?)
   - getProjectTimeEntries(projectId)
   - getDeveloperTimeEntries(developerId, dateRange)
   - calculateTotalTime(projectId)

2. `/src/hooks/useTimeTracking.ts`
   - useTimeTracking(projectId, stepId)
   - Returns: { isTracking, elapsed, start, stop, pause, resume }
   - Auto-pause on tab/window blur
   - Auto-resume on focus
   - Persist to localStorage between refreshes

3. Update `/src/store/developerStore.ts`:
   - Track active time entry
   - Start timer when beginning step
   - Pause when leaving workspace
   - Stop when submitting step
   - Include duration in step submission

4. `/src/components/features/developer/TimeTracker.tsx`
   - Displays current tracking status
   - Elapsed time on current step
   - Total time on project
   - Pause/Resume toggle
   - Visual indicator when tracking

5. `/src/app/(dashboard)/developer/time/page.tsx` - Time report
   - Date range selector
   - Time entries table
   - Project breakdown
   - Daily/Weekly chart
   - Export to CSV

6. Add time data to project completion:
   - Store actual_hours on project
   - Compare to estimated_hours
   - Use for future estimation improvement
```

---

# APP FACTORY: Expo EAS Integration Package

## Build Management & Preview System

### Version 1.0 | Critical Path Addition

---

# OVERVIEW

App Factory is a multi-tenant SaaS platform that orchestrates AI-assisted app development through structured workflows. The system transforms client requirements into complete applications via:

- **AI-Powered Intake**: Claude-driven interviews that generate structured specs
- **Spec Approval Flow**: Versioned specifications with client approval gates
- **Developer Workspace**: Guided build execution with prompt sequences
- **Quality Gates**: Automated validation and approval checkpoints

### Core Data Flow

```
Client Intake → AI Spec Generation → Client Approval → Developer Build → Quality Gates → Deployment
```

### Key Technologies

- **Frontend**: Next.js 16 + React 19 + TypeScript
- **UI**: shadcn/ui (Radix primitives) + Tailwind CSS v4 + next-themes
- **Backend**: Supabase (PostgreSQL + Auth + RLS + Storage)
- **State**: Zustand stores + TanStack Query for server state
- **AI**: Anthropic Claude API for spec generation and build assistance
- **Validation**: Zod schemas for type-safe data handling

## Project Structure

```
src/
├── app/                    # Next.js app router
│   ├── (auth)/            # Route groups for auth pages
│   ├── (dashboard)/       # Protected dashboard routes
│   ├── api/               # API routes (Supabase edge functions)
│   ├── globals.css        # Global styles + Tailwind
│   ├── layout.tsx         # Root layout with theme provider
│   └── page.tsx           # Landing/home page
├── components/
│   ├── features/          # Feature-specific components
│   ├── forms/             # Reusable form components
│   ├── layout/            # Layout components (nav, sidebar)
│   └── ui/                # shadcn/ui components
├── constants/             # App constants and config
├── hooks/                 # Custom React hooks
├── lib/
│   ├── ai/                # AI integration (Claude API)
│   ├── supabase/          # Database client and utilities
│   └── utils/             # Utility functions
├── store/                 # Zustand state stores
└── types/                 # TypeScript type definitions
```

## Critical Patterns & Conventions

### Authentication & Authorization

- Use Supabase Auth with RLS policies for data access
- Route protection via middleware checking `auth.users` session
- User roles: `client`, `developer`, `admin` stored in `users` table
- Organizations for multi-tenancy with foreign key relationships

### Data Fetching

- TanStack Query for server state management
- Custom hooks in `/hooks` for data operations
- Supabase client initialized in `/lib/supabase/client.ts`
- RLS policies ensure users only access their organization's data

### State Management

- Zustand stores in `/store` for client-side state
- Separate stores for auth, projects, specs, etc.
- Actions follow `{entity}Store` naming (e.g., `useProjectStore`)

### Component Organization

- Feature components in `/components/features/{feature}/`
- Shared UI components in `/components/ui/` (shadcn)
- Form components in `/components/forms/` with Zod validation
- Layout components handle responsive design and navigation

### API Integration

- Supabase client for database operations
- Claude API calls via `/lib/ai/` utilities
- Environment variables prefixed with `NEXT_PUBLIC_` for client access
- Server-side operations in API routes under `/app/api/`

### Validation & Types

- Zod schemas in `/types/` for runtime validation
- TypeScript interfaces match database schema
- Validate all user inputs and API responses

## Developer Workflows

### Local Development

```bash
npm run dev          # Start dev server with hot reload
npm run build        # Production build
npm run lint         # ESLint checking
```

### Database Setup

- Run SQL migrations in Supabase dashboard
- Enable RLS on all tables
- Set up auth hooks for user registration
- Configure storage buckets for file uploads

### AI Integration

- Claude API key required for spec generation
- Rate limiting and error handling for API calls
- Context window management for long conversations
- JSON parsing with fallback error handling

### Build Process

- Follow phased prompts in `/docs/prompts.md`
- Implement quality gates before advancing phases
- Test auth flows and data permissions
- Validate spec generation and approval workflows

## Key Files to Reference

- `/docs/prompts.md` - Complete build orchestration guide
- `/src/lib/supabase/client.ts` - Database client setup
- `/src/store/auth.ts` - Authentication state management
- `/src/types/index.ts` - Core type definitions
- `/src/components/ui/` - UI component library usage
- `/src/hooks/useAuth.ts` - Authentication hook patterns

## Common Patterns

### Database Queries

```typescript
// Use TanStack Query with Supabase
const { data: projects } = useQuery({
  queryKey: ["projects", orgId],
  queryFn: () =>
    supabase.from("projects").select("*").eq("organization_id", orgId),
});
```

### Component Structure

```typescript
// Feature components follow this pattern
export function ProjectList() {
  const { data: projects } = useProjects()

  return (
    <div className="space-y-4">
      {projects?.map(project => (
        <ProjectCard key={project.id} project={project} />
      ))}
    </div>
  )
}
```

### Form Handling

```typescript
// Zod + react-hook-form pattern
const schema = z.object({
  name: z.string().min(1, "Required"),
  email: z.string().email(),
});

export function ContactForm() {
  const form = useForm<z.infer<typeof schema>>({
    resolver: zodResolver(schema),
  });

  // Form implementation
}
```

### State Updates

```typescript
// Zustand store pattern
interface ProjectStore {
  projects: Project[];
  addProject: (project: Project) => void;
}

export const useProjectStore = create<ProjectStore>((set) => ({
  projects: [],
  addProject: (project) =>
    set((state) => ({
      projects: [...state.projects, project],
    })),
}));
```

## Quality Gates & Validation

- All database operations respect RLS policies
- Client-side validation matches server-side checks
- Error boundaries for AI API failures
- Loading states for async operations
- Accessibility compliance with shadcn/ui defaults

## Deployment Considerations

- Environment variables configured in Vercel
- Supabase project in production mode
- API keys with appropriate rate limits
- Database backups and migration scripts
- Monitoring and error tracking setup

---

# PHASE 4.5: EXPO EAS INTEGRATION (Insert after Phase 4.4)

---

### [Agent Prompt 4.5.1 - EAS Client Library]

````
Create the Expo EAS API client library for App Factory.

We need to interact with EAS Build and EAS Update APIs to:
- Trigger iOS and Android builds
- Publish OTA updates for instant previews
- Check build status
- Retrieve build artifacts and URLs

Create `/src/lib/expo/eas-client.ts`:

```typescript
/**
 * Expo Application Services (EAS) Client
 *
 * Handles all interactions with EAS Build and EAS Update APIs
 * Docs: https://docs.expo.dev/eas/
 */

import { z } from 'zod';

// =============================================================================
// TYPES
// =============================================================================

export type Platform = 'ios' | 'android' | 'all';
export type BuildProfile = 'development' | 'preview' | 'production';
export type BuildStatus = 'new' | 'in-queue' | 'in-progress' | 'pending-cancel' | 'canceled' | 'finished' | 'errored';

export interface EASBuild {
  id: string;
  platform: 'ios' | 'android';
  status: BuildStatus;
  buildProfile: string;
  sdkVersion: string;
  runtimeVersion: string;
  appVersion: string;
  buildNumber: string;
  gitCommitHash?: string;
  createdAt: string;
  updatedAt: string;
  completedAt?: string;
  expirationDate?: string;
  // Artifacts
  artifacts?: {
    buildUrl?: string;      // Download URL for .ipa or .apk
    applicationArchiveUrl?: string;
  };
  // Error info
  error?: {
    message: string;
    errorCode: string;
  };
  // Logs
  logsUrl?: string;
}

export interface EASUpdate {
  id: string;
  group: string;
  runtimeVersion: string;
  platform: 'ios' | 'android';
  gitCommitHash?: string;
  message?: string;
  createdAt: string;
  // QR code data
  manifestPermalink: string;
}

export interface EASProject {
  id: string;
  slug: string;
  ownerAccount: {
    name: string;
  };
}

// =============================================================================
// CONFIGURATION
// =============================================================================

const EAS_API_BASE = 'https://api.expo.dev/v2';

const getHeaders = () => {
  const token = process.env.EXPO_ACCESS_TOKEN;
  if (!token) {
    throw new Error('EXPO_ACCESS_TOKEN is not configured');
  }
  return {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json',
  };
};

// =============================================================================
// API CLIENT
// =============================================================================

/**
 * Get EAS project by slug
 */
export async function getProject(
  ownerAccount: string,
  projectSlug: string
): Promise<EASProject | null> {
  const response = await fetch(
    `${EAS_API_BASE}/projects/@${ownerAccount}/${projectSlug}`,
    { headers: getHeaders() }
  );

  if (!response.ok) {
    if (response.status === 404) return null;
    throw new Error(`Failed to get project: ${response.statusText}`);
  }

  const data = await response.json();
  return data.data;
}

/**
 * Trigger a new EAS Build
 *
 * Note: This uses the EAS Build API. In practice, you may want to
 * trigger builds via GitHub Actions or the EAS CLI for more control.
 */
export async function triggerBuild(params: {
  projectId: string;
  platform: 'ios' | 'android';
  profile: BuildProfile;
  message?: string;
}): Promise<{ buildId: string }> {
  const { projectId, platform, profile, message } = params;

  // EAS Build is typically triggered via CLI, but we can use the webhook approach
  // or the GraphQL API for programmatic access

  const response = await fetch(`${EAS_API_BASE}/eas-build`, {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify({
      projectId,
      platform,
      profile,
      message: message || 'Build triggered from App Factory',
    }),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(`Failed to trigger build: ${error.message || response.statusText}`);
  }

  const data = await response.json();
  return { buildId: data.data.id };
}

/**
 * Get build status and details
 */
export async function getBuild(buildId: string): Promise<EASBuild> {
  const response = await fetch(
    `${EAS_API_BASE}/eas-build/${buildId}`,
    { headers: getHeaders() }
  );

  if (!response.ok) {
    throw new Error(`Failed to get build: ${response.statusText}`);
  }

  const data = await response.json();
  return data.data;
}

/**
 * List builds for a project
 */
export async function listBuilds(params: {
  projectId: string;
  platform?: Platform;
  status?: BuildStatus;
  limit?: number;
}): Promise<EASBuild[]> {
  const { projectId, platform, status, limit = 10 } = params;

  const queryParams = new URLSearchParams({
    projectId,
    limit: limit.toString(),
  });

  if (platform && platform !== 'all') {
    queryParams.set('platform', platform);
  }
  if (status) {
    queryParams.set('status', status);
  }

  const response = await fetch(
    `${EAS_API_BASE}/eas-build?${queryParams}`,
    { headers: getHeaders() }
  );

  if (!response.ok) {
    throw new Error(`Failed to list builds: ${response.statusText}`);
  }

  const data = await response.json();
  return data.data;
}

/**
 * Publish an EAS Update (OTA update for instant preview)
 *
 * This creates a new update that can be loaded via QR code
 */
export async function publishUpdate(params: {
  projectId: string;
  branch: string;
  message?: string;
  runtimeVersion: string;
}): Promise<EASUpdate[]> {
  const { projectId, branch, message, runtimeVersion } = params;

  const response = await fetch(`${EAS_API_BASE}/eas-update`, {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify({
      projectId,
      branch,
      message: message || 'Update from App Factory',
      runtimeVersion,
    }),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(`Failed to publish update: ${error.message || response.statusText}`);
  }

  const data = await response.json();
  return data.data; // Returns array with iOS and Android updates
}

/**
 * Get update group details
 */
export async function getUpdateGroup(groupId: string): Promise<EASUpdate[]> {
  const response = await fetch(
    `${EAS_API_BASE}/eas-update/group/${groupId}`,
    { headers: getHeaders() }
  );

  if (!response.ok) {
    throw new Error(`Failed to get update group: ${response.statusText}`);
  }

  const data = await response.json();
  return data.data;
}

/**
 * Generate QR code URL for an update
 *
 * The QR code links to exp://u.expo.dev/update/{updateId}
 */
export function generateUpdateQRCodeUrl(update: EASUpdate): string {
  // Use a QR code generation service
  const updateUrl = update.manifestPermalink;
  const encodedUrl = encodeURIComponent(updateUrl);

  // Using QR Server API (free, no auth required)
  return `https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${encodedUrl}`;
}

/**
 * Generate Expo Go deep link for testing
 */
export function generateExpoGoLink(update: EASUpdate): string {
  return update.manifestPermalink;
}

// =============================================================================
// WEBHOOK VERIFICATION
// =============================================================================

/**
 * Verify EAS webhook signature
 */
export function verifyWebhookSignature(
  payload: string,
  signature: string,
  secret: string
): boolean {
  const crypto = require('crypto');
  const expectedSignature = crypto
    .createHmac('sha256', secret)
    .update(payload)
    .digest('hex');

  return crypto.timingSafeEqual(
    Buffer.from(signature),
    Buffer.from(expectedSignature)
  );
}
````

Create `/src/lib/expo/index.ts` to export all:

```typescript
export * from "./eas-client";
```

Ensure proper error handling and add JSDoc comments explaining each function.

```

---

### [Agent Prompt 4.5.2 - Build Management API Routes]

```

Create API routes for managing EAS builds in App Factory.

These routes will:

- Trigger new builds for client app projects
- Check build status
- List build history
- Handle EAS webhooks for status updates

1. `/src/app/api/builds/route.ts` - List and create builds

```typescript
import { NextRequest, NextResponse } from "next/server";
import { createRouteHandlerClient } from "@/lib/supabase/server";
import {
  triggerBuild,
  listBuilds,
  type Platform,
  type BuildProfile,
} from "@/lib/expo";
import { z } from "zod";

// POST - Trigger a new build
const TriggerBuildSchema = z.object({
  projectId: z.string().uuid(),
  platform: z.enum(["ios", "android", "all"]),
  profile: z.enum(["development", "preview", "production"]).default("preview"),
  message: z.string().optional(),
});

export async function POST(request: NextRequest) {
  try {
    const supabase = createRouteHandlerClient();

    // Verify authentication
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();
    if (authError || !user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Parse and validate request
    const body = await request.json();
    const { projectId, platform, profile, message } =
      TriggerBuildSchema.parse(body);

    // Verify user is project developer
    const { data: project, error: projectError } = await supabase
      .from("projects")
      .select("id, title, developer_id")
      .eq("id", projectId)
      .single();

    if (projectError || !project) {
      return NextResponse.json({ error: "Project not found" }, { status: 404 });
    }

    if (project.developer_id !== user.id) {
      return NextResponse.json({ error: "Not authorized" }, { status: 403 });
    }

    // Get project's Expo configuration
    const { data: infra } = await supabase
      .from("client_app_infrastructure")
      .select("expo_project_id, eas_project_id")
      .eq("project_id", projectId)
      .single();

    if (!infra?.eas_project_id) {
      return NextResponse.json(
        { error: "EAS not configured for this project" },
        { status: 400 },
      );
    }

    // Trigger build(s)
    const buildResults = [];
    const platforms: ("ios" | "android")[] =
      platform === "all" ? ["ios", "android"] : [platform];

    for (const p of platforms) {
      const result = await triggerBuild({
        projectId: infra.eas_project_id,
        platform: p,
        profile,
        message: message || `Build for ${project.title}`,
      });

      // Record in build_previews
      await supabase.from("build_previews").insert({
        project_id: projectId,
        preview_type: profile === "production" ? "testflight" : "expo_dev",
        platform: p,
        eas_build_id: result.buildId,
        eas_build_status: "new",
        environment: profile,
        created_by: user.id,
      });

      buildResults.push({ platform: p, buildId: result.buildId });
    }

    // Notify client
    const { data: clientData } = await supabase
      .from("projects")
      .select("client_id, title")
      .eq("id", projectId)
      .single();

    if (clientData) {
      await supabase.from("notifications").insert({
        user_id: clientData.client_id,
        type: "build_started",
        title: "Build Started",
        message: `A new ${platform} build has been started for ${clientData.title}`,
        project_id: projectId,
        metadata: { builds: buildResults },
      });
    }

    return NextResponse.json({
      success: true,
      builds: buildResults,
    });
  } catch (error) {
    console.error("Build trigger error:", error);
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.errors }, { status: 400 });
    }
    return NextResponse.json(
      { error: "Failed to trigger build" },
      { status: 500 },
    );
  }
}

// GET - List builds for a project
export async function GET(request: NextRequest) {
  try {
    const supabase = createRouteHandlerClient();

    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const projectId = searchParams.get("projectId");

    if (!projectId) {
      return NextResponse.json(
        { error: "projectId required" },
        { status: 400 },
      );
    }

    // Get builds from our database
    const { data: previews, error } = await supabase
      .from("build_previews")
      .select("*")
      .eq("project_id", projectId)
      .in("preview_type", ["expo_dev", "testflight", "play_internal"])
      .order("created_at", { ascending: false })
      .limit(20);

    if (error) throw error;

    return NextResponse.json({ builds: previews });
  } catch (error) {
    console.error("List builds error:", error);
    return NextResponse.json(
      { error: "Failed to list builds" },
      { status: 500 },
    );
  }
}
```

1. `/src/app/api/builds/[buildId]/route.ts` - Get build details

```typescript
import { NextRequest, NextResponse } from "next/server";
import { createRouteHandlerClient } from "@/lib/supabase/server";
import { getBuild } from "@/lib/expo";

export async function GET(
  request: NextRequest,
  { params }: { params: { buildId: string } },
) {
  try {
    const supabase = createRouteHandlerClient();

    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Get from our database first
    const { data: preview } = await supabase
      .from("build_previews")
      .select("*, projects!inner(client_id, developer_id)")
      .eq("eas_build_id", params.buildId)
      .single();

    if (!preview) {
      return NextResponse.json({ error: "Build not found" }, { status: 404 });
    }

    // Verify access
    const project = preview.projects as any;
    if (project.client_id !== user.id && project.developer_id !== user.id) {
      return NextResponse.json({ error: "Not authorized" }, { status: 403 });
    }

    // Get fresh status from EAS
    const easBuild = await getBuild(params.buildId);

    // Update our record if status changed
    if (easBuild.status !== preview.eas_build_status) {
      await supabase
        .from("build_previews")
        .update({
          eas_build_status: easBuild.status,
          eas_build_url: easBuild.artifacts?.buildUrl,
          eas_build_logs_url: easBuild.logsUrl,
          build_version: easBuild.appVersion,
          build_number: easBuild.buildNumber,
        })
        .eq("id", preview.id);
    }

    return NextResponse.json({
      preview: {
        ...preview,
        eas_build_status: easBuild.status,
        eas_build_url: easBuild.artifacts?.buildUrl,
      },
      easBuild,
    });
  } catch (error) {
    console.error("Get build error:", error);
    return NextResponse.json(
      { error: "Failed to get build details" },
      { status: 500 },
    );
  }
}
```

1. `/src/app/api/webhooks/eas/route.ts` - Handle EAS webhooks

```typescript
import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { verifyWebhookSignature } from "@/lib/expo";

// Use service role for webhook handling
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
);

export async function POST(request: NextRequest) {
  try {
    const signature = request.headers.get("expo-signature");
    const body = await request.text();

    // Verify webhook signature
    const webhookSecret = process.env.EAS_WEBHOOK_SECRET;
    if (webhookSecret && signature) {
      const isValid = verifyWebhookSignature(body, signature, webhookSecret);
      if (!isValid) {
        return NextResponse.json(
          { error: "Invalid signature" },
          { status: 401 },
        );
      }
    }

    const payload = JSON.parse(body);
    const {
      id: buildId,
      platform,
      status,
      artifacts,
      error: buildError,
    } = payload;

    // Find our preview record
    const { data: preview } = await supabase
      .from("build_previews")
      .select("id, project_id")
      .eq("eas_build_id", buildId)
      .single();

    if (!preview) {
      console.log("Build not found in our system:", buildId);
      return NextResponse.json({ received: true });
    }

    // Update preview record
    const updates: Record<string, any> = {
      eas_build_status: status,
    };

    if (artifacts?.buildUrl) {
      updates.eas_build_url = artifacts.buildUrl;
    }

    if (status === "finished") {
      // Build completed successfully
      const { data: project } = await supabase
        .from("projects")
        .select("client_id, title")
        .eq("id", preview.project_id)
        .single();

      if (project) {
        await supabase.from("notifications").insert({
          user_id: project.client_id,
          type: "build_complete",
          title: `${platform.toUpperCase()} Build Complete`,
          message: `The ${platform} build for ${project.title} is ready for testing`,
          project_id: preview.project_id,
          metadata: { buildId, platform, downloadUrl: artifacts?.buildUrl },
        });
      }
    }

    if (status === "errored") {
      updates.notes = buildError?.message || "Build failed";

      const { data: project } = await supabase
        .from("projects")
        .select("developer_id, title")
        .eq("id", preview.project_id)
        .single();

      if (project) {
        await supabase.from("notifications").insert({
          user_id: project.developer_id,
          type: "build_failed",
          title: `${platform.toUpperCase()} Build Failed`,
          message: buildError?.message || "Build failed with an error",
          project_id: preview.project_id,
          metadata: { buildId, platform, error: buildError },
        });
      }
    }

    await supabase.from("build_previews").update(updates).eq("id", preview.id);

    return NextResponse.json({ received: true });
  } catch (error) {
    console.error("Webhook error:", error);
    return NextResponse.json(
      { error: "Webhook processing failed" },
      { status: 500 },
    );
  }
}
```

Ensure all routes handle errors gracefully and log appropriately.

```

---

### [Agent Prompt 4.5.3 - Preview Generation System]

```

Create the preview generation system for instant client review via QR codes.

This uses EAS Update to publish OTA updates that clients can view instantly
in Expo Go without going through a full build.

1. `/src/app/api/previews/route.ts` - Create and list previews

```typescript
import { NextRequest, NextResponse } from "next/server";
import { createRouteHandlerClient } from "@/lib/supabase/server";
import {
  publishUpdate,
  generateUpdateQRCodeUrl,
  generateExpoGoLink,
} from "@/lib/expo";
import { z } from "zod";

const CreatePreviewSchema = z.object({
  projectId: z.string().uuid(),
  message: z.string().optional(),
  branch: z.string().default("preview"),
});

// POST - Publish a new preview (EAS Update)
export async function POST(request: NextRequest) {
  try {
    const supabase = createRouteHandlerClient();

    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { projectId, message, branch } = CreatePreviewSchema.parse(body);

    // Verify developer access
    const { data: project } = await supabase
      .from("projects")
      .select("id, title, developer_id, client_id")
      .eq("id", projectId)
      .single();

    if (!project || project.developer_id !== user.id) {
      return NextResponse.json({ error: "Not authorized" }, { status: 403 });
    }

    // Get Expo config
    const { data: infra } = await supabase
      .from("client_app_infrastructure")
      .select("expo_project_id, eas_project_id")
      .eq("project_id", projectId)
      .single();

    if (!infra?.eas_project_id) {
      return NextResponse.json(
        { error: "EAS not configured for this project" },
        { status: 400 },
      );
    }

    // Get runtime version from app.json (or use default)
    const runtimeVersion = "1.0.0"; // In production, read from app.json

    // Publish update
    const updates = await publishUpdate({
      projectId: infra.eas_project_id,
      branch,
      message: message || `Preview for ${project.title}`,
      runtimeVersion,
    });

    // Create preview records for each platform
    const previews = [];
    for (const update of updates) {
      const qrCodeUrl = generateUpdateQRCodeUrl(update);
      const expoGoLink = generateExpoGoLink(update);

      const { data: preview } = await supabase
        .from("build_previews")
        .insert({
          project_id: projectId,
          preview_type: "expo_publish",
          platform: update.platform,
          expo_update_id: update.id,
          expo_update_url: expoGoLink,
          expo_qr_code_url: qrCodeUrl,
          expo_channel: branch,
          expo_runtime_version: runtimeVersion,
          build_version: update.group,
          environment: "preview",
          created_by: user.id,
          expires_at: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days
        })
        .select()
        .single();

      previews.push(preview);
    }

    // Notify client
    await supabase.from("notifications").insert({
      user_id: project.client_id,
      type: "preview_ready",
      title: "Preview Ready",
      message: `A new preview is available for ${project.title}. Scan the QR code to view.`,
      project_id: projectId,
      metadata: {
        previewIds: previews.map((p) => p?.id),
        qrCodes: previews.map((p) => p?.expo_qr_code_url),
      },
    });

    return NextResponse.json({
      success: true,
      previews,
    });
  } catch (error) {
    console.error("Create preview error:", error);
    return NextResponse.json(
      { error: "Failed to create preview" },
      { status: 500 },
    );
  }
}

// GET - List previews for a project
export async function GET(request: NextRequest) {
  try {
    const supabase = createRouteHandlerClient();

    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const projectId = searchParams.get("projectId");
    const activeOnly = searchParams.get("active") === "true";

    if (!projectId) {
      return NextResponse.json(
        { error: "projectId required" },
        { status: 400 },
      );
    }

    let query = supabase
      .from("build_previews")
      .select("*")
      .eq("project_id", projectId)
      .order("created_at", { ascending: false });

    if (activeOnly) {
      query = query.or("expires_at.is.null,expires_at.gt.now()");
    }

    const { data: previews, error } = await query.limit(20);

    if (error) throw error;

    return NextResponse.json({ previews });
  } catch (error) {
    console.error("List previews error:", error);
    return NextResponse.json(
      { error: "Failed to list previews" },
      { status: 500 },
    );
  }
}
```

1. `/src/lib/expo/qr-generator.ts` - QR code utilities

```typescript
/**
 * QR Code generation utilities for Expo previews
 */

export interface QRCodeOptions {
  size?: number;
  format?: "png" | "svg";
  margin?: number;
  color?: string;
  bgColor?: string;
}

/**
 * Generate QR code URL using external service
 */
export function generateQRCodeUrl(
  data: string,
  options: QRCodeOptions = {},
): string {
  const {
    size = 300,
    format = "png",
    margin = 1,
    color = "000000",
    bgColor = "ffffff",
  } = options;

  const encodedData = encodeURIComponent(data);

  // Using QR Server API (free, reliable)
  return (
    `https://api.qrserver.com/v1/create-qr-code/?` +
    `size=${size}x${size}&` +
    `data=${encodedData}&` +
    `margin=${margin}&` +
    `color=${color}&` +
    `bgcolor=${bgColor}&` +
    `format=${format}`
  );
}

/**
 * Generate QR code as base64 data URL (for embedding)
 */
export async function generateQRCodeDataUrl(
  data: string,
  options: QRCodeOptions = {},
): Promise<string> {
  const url = generateQRCodeUrl(data, { ...options, format: "png" });

  const response = await fetch(url);
  const buffer = await response.arrayBuffer();
  const base64 = Buffer.from(buffer).toString("base64");

  return `data:image/png;base64,${base64}`;
}

/**
 * Generate Expo Go deep link
 */
export function generateExpoDeepLink(updateUrl: string): string {
  // Format: exp://u.expo.dev/update/{updateId}
  return updateUrl;
}

/**
 * Generate instructions for viewing preview
 */
export function generatePreviewInstructions(
  platform: "ios" | "android",
): string {
  if (platform === "ios") {
    return `
1. Download "Expo Go" from the App Store
2. Open the Camera app
3. Point at the QR code
4. Tap the notification to open in Expo Go
    `.trim();
  }

  return `
1. Download "Expo Go" from Google Play
2. Open Expo Go app
3. Tap "Scan QR Code"
4. Point at the QR code
  `.trim();
}
```

1. Update `/src/lib/expo/index.ts`:

```typescript
export * from "./eas-client";
export * from "./qr-generator";
```

```

---

### [Agent Prompt 4.5.4 - Preview UI Components]

```

Create React components for displaying and managing previews.

1. `/src/components/features/previews/PreviewCard.tsx`

```typescript
'use client';

import { useState } from 'react';
import Image from 'next/image';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Smartphone, Monitor, Copy, Check, ExternalLink, Clock } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

interface PreviewCardProps {
  preview: {
    id: string;
    preview_type: string;
    platform: string;
    expo_qr_code_url?: string;
    expo_update_url?: string;
    testflight_public_link?: string;
    eas_build_url?: string;
    eas_build_status?: string;
    build_version?: string;
    environment?: string;
    created_at: string;
    expires_at?: string;
    notes?: string;
  };
  showQR?: boolean;
}

export function PreviewCard({ preview, showQR = true }: PreviewCardProps) {
  const [copied, setCopied] = useState(false);

  const isExpired = preview.expires_at && new Date(preview.expires_at) < new Date();
  const previewUrl = preview.expo_update_url || preview.testflight_public_link || preview.eas_build_url;

  const handleCopy = async () => {
    if (previewUrl) {
      await navigator.clipboard.writeText(previewUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const getStatusColor = (status?: string) => {
    switch (status) {
      case 'finished': return 'bg-green-100 text-green-800';
      case 'in-progress': return 'bg-blue-100 text-blue-800';
      case 'errored': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getPlatformIcon = () => {
    return preview.platform === 'ios' ? (
      <Smartphone className="h-4 w-4" />
    ) : (
      <Monitor className="h-4 w-4" />
    );
  };

  return (
    <Card className={isExpired ? 'opacity-60' : ''}>
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            {getPlatformIcon()}
            <CardTitle className="text-lg capitalize">
              {preview.platform} Preview
            </CardTitle>
          </div>
          <div className="flex gap-2">
            {preview.eas_build_status && (
              <Badge className={getStatusColor(preview.eas_build_status)}>
                {preview.eas_build_status}
              </Badge>
            )}
            <Badge variant="outline">{preview.environment || 'preview'}</Badge>
          </div>
        </div>
        <CardDescription className="flex items-center gap-2 text-sm">
          <Clock className="h-3 w-3" />
          Created {formatDistanceToNow(new Date(preview.created_at))} ago
          {isExpired && <span className="text-red-500">(Expired)</span>}
        </CardDescription>
      </CardHeader>

      <CardContent>
        {showQR && preview.expo_qr_code_url && !isExpired && (
          <div className="flex flex-col items-center mb-4">
            <div className="bg-white p-4 rounded-lg border">
              <Image
                src={preview.expo_qr_code_url}
                alt="Scan to preview"
                width={200}
                height={200}
                className="rounded"
              />
            </div>
            <p className="text-sm text-muted-foreground mt-2">
              Scan with {preview.platform === 'ios' ? 'iPhone Camera' : 'Expo Go'}
            </p>
          </div>
        )}

        {preview.build_version && (
          <p className="text-sm text-muted-foreground mb-2">
            Version: {preview.build_version}
          </p>
        )}

        {preview.notes && (
          <p className="text-sm text-muted-foreground mb-4">
            {preview.notes}
          </p>
        )}

        <div className="flex gap-2">
          {previewUrl && (
            <>
              <Button
                variant="outline"
                size="sm"
                onClick={handleCopy}
                disabled={isExpired}
              >
                {copied ? (
                  <Check className="h-4 w-4 mr-1" />
                ) : (
                  <Copy className="h-4 w-4 mr-1" />
                )}
                {copied ? 'Copied!' : 'Copy Link'}
              </Button>
              <Button
                variant="outline"
                size="sm"
                asChild
                disabled={isExpired}
              >
                <a href={previewUrl} target="_blank" rel="noopener noreferrer">
                  <ExternalLink className="h-4 w-4 mr-1" />
                  Open
                </a>
              </Button>
            </>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
```

1. `/src/components/features/previews/PreviewList.tsx`

```typescript
'use client';

import { useQuery } from '@tanstack/react-query';
import { PreviewCard } from './PreviewCard';
import { Skeleton } from '@/components/ui/skeleton';
import { EmptyState } from '@/components/ui/EmptyState';
import { QrCode } from 'lucide-react';

interface PreviewListProps {
  projectId: string;
  activeOnly?: boolean;
}

async function fetchPreviews(projectId: string, activeOnly: boolean) {
  const params = new URLSearchParams({ projectId });
  if (activeOnly) params.set('active', 'true');

  const response = await fetch(`/api/previews?${params}`);
  if (!response.ok) throw new Error('Failed to fetch previews');
  return response.json();
}

export function PreviewList({ projectId, activeOnly = true }: PreviewListProps) {
  const { data, isLoading, error } = useQuery({
    queryKey: ['previews', projectId, activeOnly],
    queryFn: () => fetchPreviews(projectId, activeOnly),
    refetchInterval: 30000, // Refresh every 30s
  });

  if (isLoading) {
    return (
      <div className="grid gap-4 md:grid-cols-2">
        <Skeleton className="h-[400px]" />
        <Skeleton className="h-[400px]" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-red-500">
        Failed to load previews. Please try again.
      </div>
    );
  }

  if (!data?.previews?.length) {
    return (
      <EmptyState
        icon={QrCode}
        title="No Previews Yet"
        description="When the developer publishes a preview, you'll be able to scan a QR code to view your app."
      />
    );
  }

  return (
    <div className="grid gap-4 md:grid-cols-2">
      {data.previews.map((preview: any) => (
        <PreviewCard key={preview.id} preview={preview} />
      ))}
    </div>
  );
}
```

1. `/src/components/features/previews/CreatePreviewButton.tsx`

```typescript
'use client';

import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { Upload, Loader2 } from 'lucide-react';

interface CreatePreviewButtonProps {
  projectId: string;
}

export function CreatePreviewButton({ projectId }: CreatePreviewButtonProps) {
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState('');
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const createPreview = useMutation({
    mutationFn: async () => {
      const response = await fetch('/api/previews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ projectId, message }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to create preview');
      }

      return response.json();
    },
    onSuccess: () => {
      toast({
        title: 'Preview Published',
        description: 'QR codes are ready for the client to scan.',
      });
      queryClient.invalidateQueries({ queryKey: ['previews', projectId] });
      setOpen(false);
      setMessage('');
    },
    onError: (error: Error) => {
      toast({
        title: 'Failed to Create Preview',
        description: error.message,
        variant: 'destructive',
      });
    },
  });

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>
          <Upload className="h-4 w-4 mr-2" />
          Publish Preview
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Publish Preview</DialogTitle>
          <DialogDescription>
            This will publish an OTA update that the client can view instantly
            by scanning a QR code with Expo Go.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="message">Update Message (optional)</Label>
            <Input
              id="message"
              placeholder="e.g., Added login screen, fixed navigation"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
            />
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)}>
            Cancel
          </Button>
          <Button
            onClick={() => createPreview.mutate()}
            disabled={createPreview.isPending}
          >
            {createPreview.isPending && (
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
            )}
            Publish
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
```

1. Export all from `/src/components/features/previews/index.ts`:

```typescript
export { PreviewCard } from "./PreviewCard";
export { PreviewList } from "./PreviewList";
export { CreatePreviewButton } from "./CreatePreviewButton";
```

```

---

### [Agent Prompt 4.5.5 - Build Management UI]

```

Create the build management interface for developers.

1. `/src/components/features/builds/BuildManager.tsx`

```typescript
'use client';

import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { Loader2, Apple, Smartphone, Hammer, ExternalLink } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

interface BuildManagerProps {
  projectId: string;
}

type Platform = 'ios' | 'android' | 'all';
type Profile = 'development' | 'preview' | 'production';

async function fetchBuilds(projectId: string) {
  const response = await fetch(`/api/builds?projectId=${projectId}`);
  if (!response.ok) throw new Error('Failed to fetch builds');
  return response.json();
}

export function BuildManager({ projectId }: BuildManagerProps) {
  const [platform, setPlatform] = useState<Platform>('all');
  const [profile, setProfile] = useState<Profile>('preview');
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['builds', projectId],
    queryFn: () => fetchBuilds(projectId),
    refetchInterval: 10000, // Poll for status updates
  });

  const triggerBuild = useMutation({
    mutationFn: async () => {
      const response = await fetch('/api/builds', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ projectId, platform, profile }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to trigger build');
      }

      return response.json();
    },
    onSuccess: (data) => {
      toast({
        title: 'Build Started',
        description: `${data.builds.length} build(s) queued successfully.`,
      });
      queryClient.invalidateQueries({ queryKey: ['builds', projectId] });
    },
    onError: (error: Error) => {
      toast({
        title: 'Build Failed',
        description: error.message,
        variant: 'destructive',
      });
    },
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'finished': return 'bg-green-100 text-green-800';
      case 'in-progress': case 'in-queue': return 'bg-blue-100 text-blue-800';
      case 'errored': case 'canceled': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getPlatformIcon = (p: string) => {
    return p === 'ios' ? <Apple className="h-4 w-4" /> : <Smartphone className="h-4 w-4" />;
  };

  return (
    <div className="space-y-6">
      {/* Build Trigger Card */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Hammer className="h-5 w-5" />
            Trigger Build
          </CardTitle>
          <CardDescription>
            Build native iOS and Android binaries via EAS Build
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-4 items-end">
            <div className="space-y-2">
              <label className="text-sm font-medium">Platform</label>
              <Select value={platform} onValueChange={(v) => setPlatform(v as Platform)}>
                <SelectTrigger className="w-[140px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Both</SelectItem>
                  <SelectItem value="ios">iOS</SelectItem>
                  <SelectItem value="android">Android</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Profile</label>
              <Select value={profile} onValueChange={(v) => setProfile(v as Profile)}>
                <SelectTrigger className="w-[160px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="development">Development</SelectItem>
                  <SelectItem value="preview">Preview</SelectItem>
                  <SelectItem value="production">Production</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <Button
              onClick={() => triggerBuild.mutate()}
              disabled={triggerBuild.isPending}
            >
              {triggerBuild.isPending && (
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              )}
              Start Build
            </Button>
          </div>

          <p className="text-sm text-muted-foreground mt-4">
            {profile === 'production'
              ? 'Production builds are signed for App Store / Play Store submission.'
              : profile === 'preview'
              ? 'Preview builds can be installed directly on devices for testing.'
              : 'Development builds include dev tools and connect to local servers.'}
          </p>
        </CardContent>
      </Card>

      {/* Build History */}
      <Card>
        <CardHeader>
          <CardTitle>Build History</CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="h-6 w-6 animate-spin" />
            </div>
          ) : !data?.builds?.length ? (
            <p className="text-muted-foreground text-center py-8">
              No builds yet. Trigger your first build above.
            </p>
          ) : (
            <div className="space-y-4">
              {data.builds.map((build: any) => (
                <div
                  key={build.id}
                  className="flex items-center justify-between p-4 border rounded-lg"
                >
                  <div className="flex items-center gap-4">
                    {getPlatformIcon(build.platform)}
                    <div>
                      <div className="font-medium flex items-center gap-2">
                        {build.platform.toUpperCase()}
                        <Badge className={getStatusColor(build.eas_build_status)}>
                          {build.eas_build_status}
                        </Badge>
                      </div>
                      <div className="text-sm text-muted-foreground">
                        {build.build_version && `v${build.build_version} • `}
                        {formatDistanceToNow(new Date(build.created_at))} ago
                      </div>
                    </div>
                  </div>

                  <div className="flex gap-2">
                    {build.eas_build_url && (
                      <Button variant="outline" size="sm" asChild>
                        <a href={build.eas_build_url} target="_blank" rel="noopener noreferrer">
                          <ExternalLink className="h-4 w-4 mr-1" />
                          Download
                        </a>
                      </Button>
                    )}
                    {build.eas_build_logs_url && (
                      <Button variant="ghost" size="sm" asChild>
                        <a href={build.eas_build_logs_url} target="_blank" rel="noopener noreferrer">
                          Logs
                        </a>
                      </Button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
```

1. Export from `/src/components/features/builds/index.ts`:

```typescript
export { BuildManager } from "./BuildManager";
```

```

---

### [Agent Prompt 4.5.6 - Visual Review Gate Integration]

```

Integrate preview system with the G5 Visual Review quality gate.

Update the VisualReviewGate component to display QR codes and preview links.

1. `/src/components/features/gates/VisualReviewGate.tsx`

```typescript
'use client';

import { useState } from 'react';
import { useMutation, useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { PreviewList } from '@/components/features/previews';
import { useToast } from '@/hooks/use-toast';
import { CheckCircle2, XCircle, AlertTriangle, Smartphone, Loader2 } from 'lucide-react';

interface VisualReviewGateProps {
  gate: {
    id: string;
    gate_name: string;
    checklist: Array<{
      id: string;
      item: string;
      required: boolean;
      category?: string;
    }>;
    status: string;
  };
  projectId: string;
  screens: Array<{
    id: string;
    name: string;
  }>;
  onResolved: () => void;
}

interface ScreenFeedback {
  screenId: string;
  screenName: string;
  issues: Array<{
    description: string;
    severity: 'critical' | 'major' | 'minor' | 'cosmetic';
  }>;
  approved: boolean;
}

export function VisualReviewGate({
  gate,
  projectId,
  screens,
  onResolved,
}: VisualReviewGateProps) {
  const [checklistResponses, setChecklistResponses] = useState<Record<string, boolean>>({});
  const [screenFeedback, setScreenFeedback] = useState<ScreenFeedback[]>(
    screens.map(s => ({ screenId: s.id, screenName: s.name, issues: [], approved: false }))
  );
  const [overallNotes, setOverallNotes] = useState('');
  const [newIssue, setNewIssue] = useState({ screenId: '', description: '', severity: 'major' as const });
  const { toast } = useToast();

  const resolveGate = useMutation({
    mutationFn: async (passed: boolean) => {
      const response = await fetch(`/api/gates/${gate.id}/resolve`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          passed,
          notes: overallNotes,
          responses: gate.checklist.map(item => ({
            check_id: item.id,
            passed: checklistResponses[item.id] || false,
            notes: null,
          })),
          screenFeedback,
        }),
      });

      if (!response.ok) throw new Error('Failed to resolve gate');
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: 'Review Submitted',
        description: 'Your visual review has been recorded.',
      });
      onResolved();
    },
    onError: () => {
      toast({
        title: 'Error',
        description: 'Failed to submit review. Please try again.',
        variant: 'destructive',
      });
    },
  });

  const allRequiredChecked = gate.checklist
    .filter(item => item.required)
    .every(item => checklistResponses[item.id]);

  const hasCriticalIssues = screenFeedback.some(
    sf => sf.issues.some(i => i.severity === 'critical')
  );

  const allScreensReviewed = screenFeedback.every(sf => sf.approved || sf.issues.length > 0);

  const addIssue = () => {
    if (!newIssue.screenId || !newIssue.description) return;

    setScreenFeedback(prev => prev.map(sf => {
      if (sf.screenId === newIssue.screenId) {
        return {
          ...sf,
          issues: [...sf.issues, { description: newIssue.description, severity: newIssue.severity }],
        };
      }
      return sf;
    }));

    setNewIssue({ screenId: '', description: '', severity: 'major' });
  };

  const toggleScreenApproval = (screenId: string) => {
    setScreenFeedback(prev => prev.map(sf => {
      if (sf.screenId === screenId) {
        return { ...sf, approved: !sf.approved };
      }
      return sf;
    }));
  };

  const canApprove = allRequiredChecked && allScreensReviewed && !hasCriticalIssues;

  return (
    <div className="space-y-6">
      {/* Preview Section */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Smartphone className="h-5 w-5" />
            Preview Your App
          </CardTitle>
          <CardDescription>
            Scan the QR code with your phone to view the app in Expo Go
          </CardDescription>
        </CardHeader>
        <CardContent>
          <PreviewList projectId={projectId} activeOnly />
        </CardContent>
      </Card>

      {/* Screen Review Section */}
      <Card>
        <CardHeader>
          <CardTitle>Screen-by-Screen Review</CardTitle>
          <CardDescription>
            Review each screen and mark as approved or note any issues
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {screenFeedback.map(sf => (
            <div key={sf.screenId} className="border rounded-lg p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="font-medium">{sf.screenName}</span>
                <div className="flex items-center gap-2">
                  {sf.issues.length > 0 && (
                    <Badge variant="destructive">
                      {sf.issues.length} issue(s)
                    </Badge>
                  )}
                  <Button
                    variant={sf.approved ? "default" : "outline"}
                    size="sm"
                    onClick={() => toggleScreenApproval(sf.screenId)}
                    disabled={sf.issues.some(i => i.severity === 'critical')}
                  >
                    {sf.approved ? (
                      <>
                        <CheckCircle2 className="h-4 w-4 mr-1" />
                        Approved
                      </>
                    ) : (
                      'Approve Screen'
                    )}
                  </Button>
                </div>
              </div>

              {sf.issues.length > 0 && (
                <div className="space-y-2 mt-2">
                  {sf.issues.map((issue, idx) => (
                    <div key={idx} className="flex items-start gap-2 text-sm">
                      {issue.severity === 'critical' ? (
                        <XCircle className="h-4 w-4 text-red-500 mt-0.5" />
                      ) : (
                        <AlertTriangle className="h-4 w-4 text-yellow-500 mt-0.5" />
                      )}
                      <span>{issue.description}</span>
                      <Badge variant="outline" className="ml-auto">
                        {issue.severity}
                      </Badge>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}

          {/* Add Issue Form */}
          <div className="border-t pt-4 mt-4">
            <h4 className="font-medium mb-2">Report an Issue</h4>
            <div className="flex flex-wrap gap-2">
              <Select value={newIssue.screenId} onValueChange={(v) => setNewIssue(prev => ({ ...prev, screenId: v }))}>
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder="Select screen" />
                </SelectTrigger>
                <SelectContent>
                  {screens.map(s => (
                    <SelectItem key={s.id} value={s.name}>{s.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select value={newIssue.severity} onValueChange={(v) => setNewIssue(prev => ({ ...prev, severity: v as any }))}>
                <SelectTrigger className="w-[140px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="critical">Critical</SelectItem>
                  <SelectItem value="major">Major</SelectItem>
                  <SelectItem value="minor">Minor</SelectItem>
                  <SelectItem value="cosmetic">Cosmetic</SelectItem>
                </SelectContent>
              </Select>

              <Textarea
                placeholder="Describe the issue..."
                value={newIssue.description}
                onChange={(e) => setNewIssue(prev => ({ ...prev, description: e.target.value }))}
                className="flex-1 min-w-[200px]"
                rows={1}
              />

              <Button onClick={addIssue} disabled={!newIssue.screenId || !newIssue.description}>
                Add Issue
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Checklist Section */}
      <Card>
        <CardHeader>
          <CardTitle>Review Checklist</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {gate.checklist.map(item => (
            <div key={item.id} className="flex items-center gap-3">
              <Checkbox
                id={item.id}
                checked={checklistResponses[item.id] || false}
                onCheckedChange={(checked) =>
                  setChecklistResponses(prev => ({ ...prev, [item.id]: !!checked }))
                }
              />
              <Label htmlFor={item.id} className="flex-1">
                {item.item}
                {item.required && <span className="text-red-500 ml-1">*</span>}
              </Label>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Overall Notes */}
      <Card>
        <CardHeader>
          <CardTitle>Additional Notes</CardTitle>
        </CardHeader>
        <CardContent>
          <Textarea
            placeholder="Any additional feedback or comments..."
            value={overallNotes}
            onChange={(e) => setOverallNotes(e.target.value)}
            rows={4}
          />
        </CardContent>
      </Card>

      {/* Action Buttons */}
      <div className="flex justify-end gap-4">
        {hasCriticalIssues && (
          <p className="text-red-500 text-sm self-center">
            Cannot approve with critical issues. Developer must fix them first.
          </p>
        )}

        <Button
          variant="destructive"
          onClick={() => resolveGate.mutate(false)}
          disabled={resolveGate.isPending}
        >
          {resolveGate.isPending && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
          Request Revisions
        </Button>

        <Button
          onClick={() => resolveGate.mutate(true)}
          disabled={!canApprove || resolveGate.isPending}
        >
          {resolveGate.isPending && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
          Approve Build
        </Button>
      </div>
    </div>
  );
}
```

```

---

### [Agent Prompt 4.5.7 - Developer Workspace Integration]

```

Integrate preview and build management into the developer workspace.

Update the developer build workspace to include preview publishing and build triggering.

1. Update `/src/app/(dashboard)/developer/builds/[id]/page.tsx`:

Add a "Preview & Deploy" tab to the workspace that shows:

- Publish Preview button
- Build Manager component
- Recent previews list

```typescript
// Add to existing BuildWorkspace component

import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { BuildManager } from '@/components/features/builds';
import { PreviewList, CreatePreviewButton } from '@/components/features/previews';

// Inside BuildWorkspace, add a new tab section:

<Tabs defaultValue="prompts" className="w-full">
  <TabsList>
    <TabsTrigger value="prompts">Build Steps</TabsTrigger>
    <TabsTrigger value="preview">Preview & Deploy</TabsTrigger>
  </TabsList>

  <TabsContent value="prompts">
    {/* Existing prompt step execution UI */}
  </TabsContent>

  <TabsContent value="preview" className="space-y-6">
    <div className="flex justify-between items-center">
      <div>
        <h2 className="text-2xl font-bold">Preview & Deploy</h2>
        <p className="text-muted-foreground">
          Publish previews for client review or build production binaries
        </p>
      </div>
      <CreatePreviewButton projectId={projectId} />
    </div>

    {/* Active Previews */}
    <div>
      <h3 className="text-lg font-semibold mb-4">Active Previews</h3>
      <PreviewList projectId={projectId} activeOnly />
    </div>

    {/* Build Manager */}
    <BuildManager projectId={projectId} />
  </TabsContent>
</Tabs>
```

1. Add preview status to the StepList sidebar:

```typescript
// In StepList.tsx, add preview indicator

import { QrCode } from 'lucide-react';

// Show preview status after build_ui phase
{currentPhase === 'build_ui' && (
  <div className="p-3 border-t">
    <div className="flex items-center gap-2 text-sm text-muted-foreground">
      <QrCode className="h-4 w-4" />
      <span>Preview ready for client review</span>
    </div>
  </div>
)}
```

1. Create hook for preview state:

`/src/hooks/usePreviews.ts`:

```typescript
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

export function usePreviews(projectId: string) {
  return useQuery({
    queryKey: ["previews", projectId],
    queryFn: async () => {
      const response = await fetch(
        `/api/previews?projectId=${projectId}&active=true`,
      );
      if (!response.ok) throw new Error("Failed to fetch previews");
      return response.json();
    },
  });
}

export function useCreatePreview(projectId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (message?: string) => {
      const response = await fetch("/api/previews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ projectId, message }),
      });

      if (!response.ok) throw new Error("Failed to create preview");
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["previews", projectId] });
    },
  });
}

export function useBuilds(projectId: string) {
  return useQuery({
    queryKey: ["builds", projectId],
    queryFn: async () => {
      const response = await fetch(`/api/builds?projectId=${projectId}`);
      if (!response.ok) throw new Error("Failed to fetch builds");
      return response.json();
    },
    refetchInterval: 10000,
  });
}
```

1. Export hooks from `/src/hooks/index.ts`:

```typescript
export * from "./usePreviews";
```

```

---

### [Agent Prompt 4.5.8 - Environment Configuration]

```

Configure environment variables and add setup documentation for Expo EAS.

1. Update `/.env.example`:

```bash
# Supabase
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key

# Anthropic (Claude API)
ANTHROPIC_API_KEY=sk-ant-xxxxx

# Expo EAS
EXPO_ACCESS_TOKEN=your_expo_access_token
EAS_WEBHOOK_SECRET=your_webhook_secret

# App URL
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

1. Create `/src/lib/config.ts`:

```typescript
import { z } from "zod";

const envSchema = z.object({
  // Supabase
  NEXT_PUBLIC_SUPABASE_URL: z.string().url(),
  NEXT_PUBLIC_SUPABASE_ANON_KEY: z.string().min(1),
  SUPABASE_SERVICE_ROLE_KEY: z.string().min(1),

  // Anthropic
  ANTHROPIC_API_KEY: z.string().startsWith("sk-ant-"),

  // Expo (optional for development)
  EXPO_ACCESS_TOKEN: z.string().optional(),
  EAS_WEBHOOK_SECRET: z.string().optional(),

  // App
  NEXT_PUBLIC_APP_URL: z.string().url().default("http://localhost:3000"),
});

function validateEnv() {
  const parsed = envSchema.safeParse(process.env);

  if (!parsed.success) {
    console.error("❌ Invalid environment variables:");
    console.error(parsed.error.flatten().fieldErrors);
    throw new Error("Invalid environment variables");
  }

  return parsed.data;
}

export const env = validateEnv();

export const config = {
  supabase: {
    url: env.NEXT_PUBLIC_SUPABASE_URL,
    anonKey: env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    serviceRoleKey: env.SUPABASE_SERVICE_ROLE_KEY,
  },
  anthropic: {
    apiKey: env.ANTHROPIC_API_KEY,
  },
  expo: {
    accessToken: env.EXPO_ACCESS_TOKEN,
    webhookSecret: env.EAS_WEBHOOK_SECRET,
    isConfigured: !!env.EXPO_ACCESS_TOKEN,
  },
  app: {
    url: env.NEXT_PUBLIC_APP_URL,
  },
};
```

1. Create `/docs/EXPO_SETUP.md`:

```markdown
# Expo EAS Setup Guide for App Factory

## Prerequisites

1. **Expo Account**: Create at https://expo.dev
2. **EAS CLI**: `npm install -g eas-cli`

## Step 1: Generate Access Token

1. Go to https://expo.dev/accounts/[your-username]/settings/access-tokens
2. Click "Create Token"
3. Name it "App Factory Production"
4. Copy the token and add to `.env.local`:
```

EXPO_ACCESS_TOKEN=your_token_here

```

## Step 2: Configure Webhook (Optional but Recommended)

Webhooks notify App Factory when builds complete.

1. Go to your Expo project settings
2. Navigate to "Webhooks"
3. Add webhook:
- URL: `https://your-app-factory-domain.com/api/webhooks/eas`
- Events: Build completed, Build errored
4. Copy the signing secret and add to `.env.local`:
```

EAS_WEBHOOK_SECRET=your_secret_here

````

## Step 3: Configure EAS for Client Projects

When a developer claims a project, the following happens automatically:

1. An Expo project is created (or linked)
2. EAS credentials are configured
3. Build profiles are set up

### Manual Setup (if needed)

For each client app project:

```bash
# Initialize EAS
cd client-app-project
eas init

# Configure builds
eas build:configure

# Set up credentials
eas credentials
````

## Build Profiles

App Factory uses three build profiles:

| Profile     | Purpose       | Distribution |
| ----------- | ------------- | ------------ |
| development | Local testing | Expo Go      |
| preview     | Client review | Internal     |
| production  | App Store     | Store        |

## Troubleshooting

### "EXPO_ACCESS_TOKEN not configured"

- Verify token is in `.env.local`
- Restart the dev server
- Check token hasn't expired

### Build stuck in queue

- Check Expo status: <https://status.expo.dev>
- Free tier has limited concurrent builds
- Consider EAS Priority Builds subscription

### QR code not working

- Ensure Expo Go is installed
- Check phone is on same network (for development builds)
- Verify update hasn't expired (7 day default)

````

4. Update `/next.config.js` to validate env on build:

```javascript
/** @type {import('next').NextConfig} */
const nextConfig = {
  // Validate environment variables at build time
  env: {
    NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL,
    NEXT_PUBLIC_SUPABASE_ANON_KEY: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    NEXT_PUBLIC_APP_URL: process.env.NEXT_PUBLIC_APP_URL,
  },

  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'api.qrserver.com',
        pathname: '/v1/create-qr-code/**',
      },
      {
        protocol: 'https',
        hostname: '*.supabase.co',
        pathname: '/storage/**',
      },
    ],
  },
};

module.exports = nextConfig;
````

```

---

# VALIDATION CHECKLIST

Before proceeding, verify:

- [ ] `/src/lib/expo/eas-client.ts` compiles without errors
- [ ] `/api/builds` endpoint returns 401 without auth
- [ ] `/api/previews` endpoint returns 401 without auth
- [ ] `/api/webhooks/eas` accepts POST requests
- [ ] PreviewCard renders QR code correctly
- [ ] BuildManager shows build status
- [ ] VisualReviewGate displays previews
- [ ] Environment validation works (`npm run build` fails with missing vars)
- [ ] EAS documentation is complete

---

# INTEGRATION POINTS

| Component | Integrates With | Purpose |
|-----------|-----------------|---------|
| `eas-client.ts` | EAS Build API, EAS Update API | API communication |
| `/api/builds` | client_app_infrastructure, build_previews | Build management |
| `/api/previews` | build_previews, notifications | Preview publishing |
| `/api/webhooks/eas` | build_previews, notifications | Status updates |
| `PreviewCard` | build_previews | Display QR codes |
| `BuildManager` | /api/builds | Trigger and monitor builds |
| `VisualReviewGate` | quality_gates, build_previews | G5 gate resolution |

---

# ESTIMATED TIME BREAKDOWN

| Prompt | Task | Time |
|--------|------|------|
| 4.5.1 | EAS Client Library | 45 min |
| 4.5.2 | Build API Routes | 60 min |
| 4.5.3 | Preview Generation | 45 min |
| 4.5.4 | Preview UI Components | 45 min |
| 4.5.5 | Build Management UI | 45 min |
| 4.5.6 | Visual Review Gate | 60 min |
| 4.5.7 | Workspace Integration | 30 min |
| 4.5.8 | Environment Config | 30 min |
| **Total** | | **6-7 hours** |

---

**END OF EXPO EAS INTEGRATION PACKAGE**
```

## Goal: Connect client and developer experiences, implement approval flows, add realtime updates

**Estimated Time:** 6-8 hours  
**Prompts in Phase:** 6

### Validation Step

Before proceeding to Phase 6, verify:

- [ ] Client dashboard shows project progress in real-time
- [ ] Developer actions trigger client notifications
- [ ] Quality gates block progression until resolved
- [ ] G4 (Core Complete) gate works with checklist
- [ ] G5 (Visual Review) allows client feedback
- [ ] All status transitions are properly enforced

---

### [Agent Prompt 5.1 - Realtime Infrastructure]

```
Set up Supabase Realtime for live updates.

1. `/src/lib/supabase/realtime.ts`

   Functions:
   - subscribeToProject(projectId, callbacks)
     Subscribes to: project updates, spec changes, messages, step completions
     Returns unsubscribe function

   - subscribeToSequence(sequenceId, callbacks)
     Subscribes to: step status changes, validation results
     Returns unsubscribe function

   - broadcastToProject(projectId, event, payload)
     Sends realtime event to all project subscribers

2. `/src/hooks/useRealtimeProject.ts`

   Custom hook:
   - useRealtimeProject(projectId)
   - Subscribes on mount, unsubscribes on unmount
   - Updates Zustand stores on events
   - Returns connection status

3. `/src/hooks/useRealtimeSequence.ts`

   Custom hook:
   - useRealtimeSequence(sequenceId)
   - Updates step list on changes
   - Triggers notifications on events
   - Returns connection status

4. Update `/src/lib/supabase/migrations/` with realtime config:
   - Enable realtime for: projects, specs, prompt_steps, messages
   - Configure publication for relevant tables

5. `/src/components/ui/RealtimeIndicator.tsx`
   - Small indicator showing connection status
   - Green: Connected
   - Yellow: Reconnecting
   - Red: Disconnected
   - Tooltip with details
```

---

### [Agent Prompt 5.2 - Client Progress View]

```
Build the client-facing project progress view.

1. `/src/app/(dashboard)/client/projects/[id]/page.tsx`

   Server component:
   - Fetch project with progress
   - Fetch current spec
   - Verify user is project client
   - Render ClientProjectView

2. `/src/components/features/client/ClientProjectView.tsx`

   Layout:
   - Project header (title, status badge, developer info)
   - Progress section (visual progress bar, phase indicators)
   - Activity feed (recent updates)
   - Actions section (pending approvals, feedback)

3. `/src/components/features/client/ProgressTracker.tsx`
   - Large progress bar with percentage
   - Phase timeline below (visual steps)
   - Current phase highlighted
   - Estimated completion date
   - "On Track" / "Delayed" indicator

4. `/src/components/features/client/ActivityFeed.tsx`
   - Chronological list of events
   - Event types: Step completed, Phase changed, Feedback submitted, Gate passed
   - Timestamp and icon for each
   - Click to expand details
   - "Load More" pagination

5. `/src/components/features/client/PendingActions.tsx`
   - Cards for actions needed from client
   - "Review Visual Build" → Visual Review gate
   - "Provide Feedback" → Feedback form
   - "Approve for Launch" → Pre-launch gate
   - Badge count in navigation

6. Update with realtime:
   - Subscribe to project changes
   - Animate progress updates
   - Toast notifications for milestones
   - Activity feed auto-updates
```

---

### [Agent Prompt 5.3 - Quality Gate Implementation]

```
Implement the full quality gate system.

1. `/src/lib/quality-gates/gate-definitions.ts`

   Define all 8 gates with:
   - gateId, name, type, phase
   - triggerCondition (when to create)
   - checklist items
   - requiredApprovers
   - autoAdvanceOnPass

   Gates:
   - G1: Idea Lock (client, intake)
   - G2: Spec Approval (client, spec_generation)
   - G3: Build Kickoff (developer, client_approval)
   - G4: Core Complete (developer+AI, build_core)
   - G5: Visual Review (client, build_ui)
   - G6: Pre-Launch (both, testing)
   - G7: Deployment (client, deployment)
   - G8: Handoff (client, handoff)

2. `/src/lib/quality-gates/gate-manager.ts`

   Functions:
   - createGateForPhase(projectId, phase) - Creates appropriate gate
   - canResolveGate(gateId, userId) - Checks permission
   - resolveGate(gateId, passed, notes, userId, responses)
   - getGateBlocker(projectId) - Returns pending gate if blocking
   - advanceProjectOnGatePass(projectId, gate)

3. `/src/components/features/gates/GateResolver.tsx`

   Props: gate, onResolved

   Renders:
   - Gate name and description
   - Interactive checklist
   - Notes textarea
   - Pass/Fail buttons
   - Confirmation dialog

4. `/src/app/(dashboard)/client/projects/[id]/gates/[gateId]/page.tsx`
   - Full gate resolution page for clients
   - GateResolver component
   - Context about what they're approving
   - Previous gate history

5. Update phase transitions:
   - Before advancing, check for required gate
   - Create gate if not exists
   - Block until gate resolved
   - Advance on pass, revision on fail
```

---

### [Agent Prompt 5.4 - Visual Review Gate (G5)]

```
Implement the Visual Review gate where clients review the built UI.

1. `/src/components/features/gates/VisualReviewGate.tsx`

   Specific UI for G5 gate:
   - Instructions for client
   - Access method (TestFlight link, Expo QR, video recording)
   - Screen-by-screen checklist
   - Feedback form for issues
   - Category selection (Critical/Major/Minor/Enhancement)
   - Screenshot attachment option

2. `/src/lib/quality-gates/visual-review.ts`

   Functions:
   - createVisualReviewChecklist(spec): ChecklistItem[]
     Generates checklist from spec screens

   - categorizeVisualFeedback(feedback): CategorizedFeedback
     Organizes feedback by severity

3. `/src/components/features/gates/ScreenReviewCard.tsx`
   - Card for each screen in checklist
   - Screenshot placeholder
   - Checkboxes:
     - [ ] Layout matches design
     - [ ] Colors correct
     - [ ] Text readable
     - [ ] Interactions work
   - "Add Feedback" button

4. `/src/components/features/gates/FeedbackForm.tsx`
   - Screen selector dropdown
   - Issue description textarea
   - Severity selector
   - Screenshot upload
   - Submit adds to feedback list

5. `/src/components/features/gates/FeedbackSummary.tsx`
   - Grouped by severity
   - Critical: Must fix before launch
   - Major: Should fix
   - Minor: Can fix post-launch
   - Enhancement: Future consideration
   - Total counts per category

6. Gate resolution logic:
   - If any Critical: Gate fails, revision required
   - If Major but no Critical: Warning, client can still pass
   - Pass converts feedback to tasks for developer
```

---

### [Agent Prompt 5.5 - Feedback System]

```
Implement the feedback system for client-developer communication.

1. `/src/lib/supabase/feedback.ts`

   Functions:
   - createFeedback(projectId, userId, feedbackData)
   - getProjectFeedback(projectId, filters)
   - updateFeedbackStatus(feedbackId, status, resolution)
   - getOpenFeedbackCount(projectId)

2. `/src/app/api/feedback/route.ts`

   POST: Create feedback
   - Validate user is project participant
   - Save feedback with AI interpretation
   - Notify developer via realtime
   - Return created feedback

   GET: List feedback
   - Filter by project, status, type
   - Include user info
   - Paginate results

3. `/src/lib/ai/feedback-interpreter.ts`

   async function interpretFeedback(feedback: string, spec: Spec): FeedbackInterpretation

   AI analyzes feedback to determine:
   - Affected screens
   - Affected features
   - Severity estimate
   - Suggested tasks
   - Impact on timeline

4. `/src/components/features/feedback/FeedbackList.tsx`
   - List of feedback items
   - Filter by status (open, acknowledged, resolved)
   - Sort by severity, date
   - Quick actions (acknowledge, resolve)

5. `/src/components/features/feedback/FeedbackItem.tsx`
   - Feedback content
   - AI interpretation (if available)
   - Status badge
   - Resolution notes
   - Attachments
   - "Resolve" button for developer

6. `/src/components/features/feedback/NewFeedbackForm.tsx`
   - Type selector (bug, change, question)
   - Description textarea
   - Screen selector
   - Attachment upload
   - Submit button
```

---

### [Agent Prompt 5.6 - Notification System]

```
Implement notifications for project events.

1. `/src/lib/notifications/types.ts`

   NotificationType enum:
   - project_assigned
   - spec_approved
   - step_completed
   - phase_advanced
   - gate_pending
   - gate_resolved
   - feedback_received
   - feedback_resolved
   - build_complete

   Notification interface:
   - id, userId, type, title, message
   - projectId, metadata
   - read, createdAt

2. `/src/lib/notifications/notification-service.ts`

   Functions:
   - createNotification(userId, type, data)
   - getUnreadNotifications(userId)
   - markAsRead(notificationId)
   - markAllAsRead(userId)

3. Create notifications table (add to schema):
   - id, user_id, type, title, message
   - project_id, metadata (JSONB)
   - read (boolean), created_at

4. `/src/components/features/notifications/NotificationBell.tsx`
   - Bell icon in header
   - Badge with unread count
   - Dropdown with recent notifications
   - "Mark all read" button
   - Link to full notifications page

5. `/src/components/features/notifications/NotificationItem.tsx`
   - Icon based on type
   - Title and message
   - Timestamp
   - Click to navigate to relevant page
   - Unread indicator

6. `/src/hooks/useNotifications.ts`
   - Fetch notifications with React Query
   - Subscribe to realtime for new notifications
   - Toast on new notification
   - Update badge count

7. Trigger notifications on events:
   - Update relevant API routes to create notifications
   - Use database triggers where appropriate
   - Batch notifications for rapid events
```

---

# PHASE 6: POLISH & LAUNCH READINESS

## Goal: Complete the UI, add landing page, handle errors, prepare for deployment

**Estimated Time:** 4-6 hours  
**Prompts in Phase:** 4

### Validation Step

Before deploying, verify:

- [ ] Landing page loads and looks professional
- [ ] Signup flow works for both client and developer
- [ ] All happy paths work end-to-end
- [ ] Error states display meaningful messages
- [ ] Loading states prevent interaction issues
- [ ] Environment variables configured for production
- [ ] Build completes without errors

---

### [Agent Prompt 6.1 - Landing Page]

```
Create the public landing page for App Factory.

1. `/src/app/page.tsx` - Landing page

   Server component (public, no auth required)

   Sections:
   - Hero: Headline, subheadline, CTA buttons
   - Problem: Pain points for clients and developers
   - Solution: How App Factory solves them
   - How It Works: 3-step visual process
   - Features: Key capabilities with icons
   - Testimonials: Placeholder for social proof
   - Pricing: Simple pricing tiers (future)
   - CTA: Final call to action
   - Footer: Links, legal, social

2. `/src/components/landing/Hero.tsx`
   - Large headline: "From Idea to App Store in Days, Not Months"
   - Subheadline explaining the value prop
   - "Start Building" button (→ signup as client)
   - "Join as Developer" link
   - Hero image/illustration
   - Social proof numbers (apps built, hours saved)

3. `/src/components/landing/HowItWorks.tsx`
   - Three step cards:
     1. "Describe Your Vision" - AI intake interview
     2. "Review Your Blueprint" - Spec approval
     3. "Watch It Come to Life" - Build tracking
   - Connecting arrows between steps
   - Icons for each step

4. `/src/components/landing/Features.tsx`
   - Grid of feature cards
   - AI-Powered Specs
   - Real-time Progress
   - Quality Guaranteed
   - Fast Turnaround
   - Transparent Pricing (future)
   - Icon and brief description each

5. `/src/components/landing/Footer.tsx`
   - App Factory logo
   - Navigation links
   - Legal links (Privacy, Terms)
   - Social media links
   - Copyright notice

6. Ensure:
   - Mobile responsive
   - Fast loading (optimize images)
   - Accessible (proper headings, alt text)
   - SEO metadata
```

---

### [Agent Prompt 6.2 - Error Handling & Loading States]

```
Implement comprehensive error handling and loading states.

1. `/src/app/error.tsx` - Root error boundary
   - Catches unhandled errors
   - Shows friendly error message
   - "Try Again" button
   - "Go Home" link
   - Log error to console (future: to service)

2. `/src/app/not-found.tsx` - 404 page
   - "Page Not Found" message
   - Helpful suggestions
   - Search input (future)
   - "Go Home" button
   - Illustration

3. `/src/components/ui/ErrorMessage.tsx`
   - Reusable inline error component
   - Icon, title, message
   - Optional retry button
   - Different variants (inline, card, full-page)

4. `/src/components/ui/LoadingSpinner.tsx`
   - Animated spinner
   - Size variants (sm, md, lg)
   - Optional label

5. `/src/components/ui/LoadingScreen.tsx`
   - Full-screen loading overlay
   - App Factory logo
   - Progress message
   - Spinner

6. `/src/components/ui/SkeletonLoaders.tsx`
   - Skeleton variants for common components:
     - ProjectCardSkeleton
     - SpecDocumentSkeleton
     - ChatMessageSkeleton
     - TableRowSkeleton
   - Animated shimmer effect

7. Add loading.tsx files:
   - `/src/app/(dashboard)/client/loading.tsx`
   - `/src/app/(dashboard)/developer/loading.tsx`
   - `/src/app/(dashboard)/client/projects/[id]/loading.tsx`
   - `/src/app/(dashboard)/developer/builds/[id]/loading.tsx`

8. Update all data fetching to handle:
   - isLoading state
   - isError state
   - error object display
   - Retry functionality
```

---

### [Agent Prompt 6.3 - Settings Pages]

```
Create settings pages for user profile management.

1. `/src/app/(dashboard)/settings/page.tsx`
   - Settings layout with sidebar navigation
   - Sections: Profile, Notifications, Security

2. `/src/app/(dashboard)/settings/profile/page.tsx`
   - Edit profile form:
     - Full name
     - Email (read-only)
     - Avatar upload
     - Bio/description
     - Skills (developers only)
   - Save button

3. `/src/app/(dashboard)/settings/notifications/page.tsx`
   - Notification preferences:
     - Email notifications on/off
     - In-app notifications on/off
     - Specific event toggles
   - Save preferences

4. `/src/app/api/users/[id]/route.ts`

   PATCH: Update user profile
   - Validate user is self
   - Update allowed fields
   - Return updated user

5. `/src/hooks/useUser.ts`
   - useUser() - Current user data
   - useUpdateUser() - Mutation for updates

6. `/src/components/features/settings/AvatarUpload.tsx`
   - Current avatar display
   - Upload new button
   - Crop modal (future)
   - Upload to Supabase Storage
   - Update user record with URL
```

---

### [Agent Prompt 6.4 - Deployment Configuration]

```
Configure the project for production deployment on Vercel.

1. `/vercel.json` - Vercel configuration
   {
     "buildCommand": "npm run build",
     "installCommand": "npm install",
     "framework": "nextjs",
     "regions": ["iad1"],
     "env": {
       "NEXT_PUBLIC_SUPABASE_URL": "@supabase-url",
       "NEXT_PUBLIC_SUPABASE_ANON_KEY": "@supabase-anon-key",
       "SUPABASE_SERVICE_ROLE_KEY": "@supabase-service-key",
       "ANTHROPIC_API_KEY": "@anthropic-api-key"
     }
   }

2. Update `/next.config.js`:
   - Enable strict mode
   - Configure image domains (Supabase storage)
   - Set output to 'standalone' for optimal deployment
   - Add security headers

3. Create `/src/lib/config.ts`:
   - Centralize environment variable access
   - Validate required vars on startup
   - Type-safe config object

4. Create `/.env.example`:
   - List all required environment variables
   - Add comments explaining each
   - Include placeholder values

5. Update `package.json` scripts:
   - "build": "next build"
   - "start": "next start"
   - "lint": "next lint"
   - "type-check": "tsc --noEmit"
   - "db:migrate": "Script to run migrations"

6. Create `/DEPLOYMENT.md`:
   - Step-by-step deployment guide
   - Environment variable setup
   - Supabase configuration
   - Domain configuration
   - Monitoring setup

7. Pre-deployment checklist:
   - [ ] All env vars set in Vercel
   - [ ] Supabase project in production mode
   - [ ] RLS policies verified
   - [ ] API keys have appropriate limits
   - [ ] Error tracking configured (future)
   - [ ] Analytics configured (future)
```

---

# APPENDIX: QUICK REFERENCE

## Command Cheatsheet

```bash
# Development
npm run dev                    # Start dev server
npm run build                  # Production build
npm run lint                   # Run linter
npm run type-check            # TypeScript check

# Database
# Run in Supabase SQL Editor:
# - migrations/001_initial_schema.sql
# - migrations/002_rls_policies.sql
# - migrations/003_functions.sql

# Deployment
vercel                        # Deploy to preview
vercel --prod                 # Deploy to production
```

## Key Files Summary

| Category | Files                                                                    |
| -------- | ------------------------------------------------------------------------ |
| Auth     | `/src/lib/supabase/client.ts`, `server.ts`, `/src/store/authStore.ts`    |
| Intake   | `/src/lib/ai/prompts/intake-system.ts`, `/src/store/intakeStore.ts`      |
| Specs    | `/src/lib/supabase/specs.ts`, `/src/types/spec.ts`                       |
| Build    | `/src/lib/prompts/sequence-generator.ts`, `/src/store/developerStore.ts` |
| Gates    | `/src/lib/quality-gates/gate-manager.ts`, `gate-definitions.ts`          |

## API Routes Summary

| Route                             | Method     | Purpose                  |
| --------------------------------- | ---------- | ------------------------ |
| `/api/chat/intake`                | POST       | Send intake message      |
| `/api/projects`                   | GET, POST  | List/create projects     |
| `/api/projects/[id]`              | GET, PATCH | Get/update project       |
| `/api/projects/[id]/claim`        | POST       | Developer claims project |
| `/api/projects/[id]/spec/approve` | POST       | Client approves spec     |
| `/api/prompts/[stepId]/complete`  | POST       | Complete build step      |
| `/api/prompts/[stepId]/validate`  | POST       | Validate step output     |
| `/api/feedback`                   | GET, POST  | List/create feedback     |

---

**END OF BUILD ORCHESTRATION PACKAGE**

_Total Prompts: 47_  
_Estimated Build Time: 40-60 hours_  
_Document Version: 1.0_
