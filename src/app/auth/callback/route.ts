import { createServerClient } from '@supabase/ssr'
import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url)
  const code = searchParams.get('code')
  // if "next" is in param, use it as the redirect URL
  const next = searchParams.get('next') ?? '/dashboard'

  if (code) {
    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        cookies: {
          getAll() {
            return request.cookies.getAll()
          },
          setAll(cookiesToSet) {
            cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value))
          },
        },
      }
    )

    const { error } = await supabase.auth.exchangeCodeForSession(code)
    if (!error) {
      // Check if user profile exists, create if not
      const { data: { user } } = await supabase.auth.getUser()

      if (user) {
        // Check if user profile exists in our users table
        const dbClient = await createClient()
        const { data: existingUser } = await dbClient
          .from('users')
          .select('id')
          .eq('id', user.id)
          .single()

        if (!existingUser) {
          // Create user profile
          const userData = user.user_metadata
          const { error: profileError } = await dbClient
            .from('users')
            .insert({
              id: user.id,
              email: user.email!,
              full_name: userData?.full_name || null,
              role: userData?.role || 'client',
              // organization_id will be set by a trigger or admin action
            })

          if (profileError) {
            console.error('Error creating user profile:', profileError)
          }
        }
      }

      return NextResponse.redirect(`${origin}${next}`)
    }
  }

  // return the user to an error page with instructions
  return NextResponse.redirect(`${origin}/auth/auth-code-error`)
}