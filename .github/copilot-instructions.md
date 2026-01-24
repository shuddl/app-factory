# App Factory - AI Coding Agent Instructions

## Architecture Overview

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
  queryKey: ['projects', orgId],
  queryFn: () => supabase
    .from('projects')
    .select('*')
    .eq('organization_id', orgId)
})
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
  name: z.string().min(1, 'Required'),
  email: z.string().email()
})

export function ContactForm() {
  const form = useForm<z.infer<typeof schema>>({
    resolver: zodResolver(schema)
  })
  
  // Form implementation
}
```

### State Updates
```typescript
// Zustand store pattern
interface ProjectStore {
  projects: Project[]
  addProject: (project: Project) => void
}

export const useProjectStore = create<ProjectStore>((set) => ({
  projects: [],
  addProject: (project) => set(state => ({
    projects: [...state.projects, project]
  }))
}))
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