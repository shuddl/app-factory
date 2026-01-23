# APP FACTORY: Build Orchestration Prompt Package
## AI Coding Agent Execution Playbook
### Version 1.0 | Sequential Build Instructions

---

# OVERVIEW

This document contains **copy-paste-ready prompts** for building the App Factory platform using AI coding assistants (Cursor, Windsurf, Claude Code, GitHub Copilot).

**Estimated Total Build Time:** 40-60 hours  
**Total Prompts:** 47  
**Phases:** 6

**Prerequisites:**
- Node.js 18+ installed
- Supabase account created
- Anthropic API key obtained
- Vercel account (for deployment)
- Git initialized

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

```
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

# PHASE 5: THE "GLUE" & QUALITY GATES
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

| Category | Files |
|----------|-------|
| Auth | `/src/lib/supabase/client.ts`, `server.ts`, `/src/store/authStore.ts` |
| Intake | `/src/lib/ai/prompts/intake-system.ts`, `/src/store/intakeStore.ts` |
| Specs | `/src/lib/supabase/specs.ts`, `/src/types/spec.ts` |
| Build | `/src/lib/prompts/sequence-generator.ts`, `/src/store/developerStore.ts` |
| Gates | `/src/lib/quality-gates/gate-manager.ts`, `gate-definitions.ts` |

## API Routes Summary

| Route | Method | Purpose |
|-------|--------|---------|
| `/api/chat/intake` | POST | Send intake message |
| `/api/projects` | GET, POST | List/create projects |
| `/api/projects/[id]` | GET, PATCH | Get/update project |
| `/api/projects/[id]/claim` | POST | Developer claims project |
| `/api/projects/[id]/spec/approve` | POST | Client approves spec |
| `/api/prompts/[stepId]/complete` | POST | Complete build step |
| `/api/prompts/[stepId]/validate` | POST | Validate step output |
| `/api/feedback` | GET, POST | List/create feedback |

---

**END OF BUILD ORCHESTRATION PACKAGE**

*Total Prompts: 47*  
*Estimated Build Time: 40-60 hours*  
*Document Version: 1.0*