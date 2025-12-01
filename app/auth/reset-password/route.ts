import { type NextRequest } from 'next/server'
import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'

export async function GET(request: NextRequest) {
    const { searchParams } = new URL(request.url)
    const code = searchParams.get('code')
    const next = '/reset-password'

    if (!code) {
        redirect('/forgot-password?error=missing_code')
    }

    const supabase = await createClient()

    // Exchange the code for a session - this sets cookies in the browser
    // The code is a one-time use token, so it will be consumed here
    const { data, error } = await supabase.auth.exchangeCodeForSession(code)

    if (error) {
        console.error("Password reset code exchange error:", error.message);
        redirect(`/forgot-password?error=${encodeURIComponent(error.message)}`)
    }

    // Verify the session was established
    if (!data.session) {
        redirect('/forgot-password?error=session_not_established')
    }

    // redirect() throws a special error that Next.js catches - don't wrap it in try-catch
    // Redirect to reset password page - session is now established via cookies
    redirect(next)
}

