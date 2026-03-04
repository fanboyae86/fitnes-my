import { NextResponse, type NextRequest } from 'next/server'
import { createServerClient, type CookieOptions } from '@supabase/ssr'
import type { Role } from '@/lib/types'

function createMiddlewareClient(request: NextRequest) {
  let response = NextResponse.next({
    request: {
      headers: request.headers,
    },
  })

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        get(name: string) {
          return request.cookies.get(name)?.value
        },
        set(name: string, value: string, options: CookieOptions) {
          response.cookies.set({ name, value, ...options })
        },
        remove(name: string, options: CookieOptions) {
          response.cookies.set({ name, value: '', ...options })
        },
      },
    }
  )

  return { supabase, response }
}

function getDashboardPath(role: Role): string {
  switch (role) {
    case 'admin':
      return '/admin'
    case 'trainer':
      return '/trainer'
    case 'client':
    default:
      return '/client'
  }
}

export async function proxy(request: NextRequest) {
  const { supabase, response } = createMiddlewareClient(request)
  const { data, error } = await supabase.auth.getUser()

  const url = request.nextUrl.clone()
  const pathname = url.pathname

  if (error || !data.user) {
    if (pathname !== '/login') {
      url.pathname = '/login'
      return NextResponse.redirect(url)
    }
    return response
  }

  const user = data.user
  const role = (user.user_metadata?.role ?? 'client') as Role

  if (pathname === '/login') {
    url.pathname = getDashboardPath(role)
    return NextResponse.redirect(url)
  }

  return response
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
}
