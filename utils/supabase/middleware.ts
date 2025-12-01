import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

const protectedPaths = ['/admin', '/private', '/profile']

export async function updateSession(request: NextRequest) {
    let supabaseResponse = NextResponse.next({
        request,
    })

    const supabase = createServerClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
        {
        cookies: {
            getAll() {
            return request.cookies.getAll()
            },
            setAll(cookiesToSet) {
            cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value))
            supabaseResponse = NextResponse.next({
                request,
            })
            cookiesToSet.forEach(({ name, value, options }) =>
                supabaseResponse.cookies.set(name, value, options)
            )
            },
        },
        }
    )

    // Do not run code between createServerClient and
    // supabase.auth.getUser(). A simple mistake could make it very hard to debug
    // issues with users being randomly logged out.

    // IMPORTANT: DO NOT REMOVE auth.getUser()

    const {
        data: { user },
    } = await supabase.auth.getUser()

    const isProtectedPath = protectedPaths.some(path =>
        request.nextUrl.pathname.startsWith(path)
    )

    if (!user && isProtectedPath) {
        // ...arahkan ke halaman login
        const url = request.nextUrl.clone()
        url.pathname = '/login'
        return NextResponse.redirect(url)
    }

    // Handle code parameter at root path (fallback for Supabase email redirects)
    // If Supabase redirects to root with code, redirect to appropriate handler
    const code = request.nextUrl.searchParams.get('code')
    const type = request.nextUrl.searchParams.get('type')
    
    if (code && request.nextUrl.pathname === '/') {
        // Redirect to appropriate handler based on type
        // If type=recovery, it's password reset, otherwise it's email confirmation
        const url = request.nextUrl.clone()
        if (type === 'recovery') {
            url.pathname = '/auth/reset-password'
        } else {
            url.pathname = '/auth/confirm'
        }
        // Preserve code and type parameters
        url.searchParams.set('code', code)
        if (type) {
            url.searchParams.set('type', type)
        }
        return NextResponse.redirect(url)
    }

    // Add pathname to headers for use in layouts
    supabaseResponse.headers.set('x-pathname', request.nextUrl.pathname)

    // IMPORTANT: You *must* return the supabaseResponse object as it is.
    // If you're creating a new response object with NextResponse.next() make sure to:
    // 1. Pass the request in it, like so:
    //    const myNewResponse = NextResponse.next({ request })
    // 2. Copy over the cookies, like so:
    //    myNewResponse.cookies.setAll(supabaseResponse.cookies.getAll())
    // 3. Change the myNewResponse object to fit your needs, but avoid changing
    //    the cookies!
    // 4. Finally:
    //    return myNewResponse
    // If this is not done, you may be causing the browser and server to go out
    // of sync and terminate the user's session prematurely!

    return supabaseResponse
}