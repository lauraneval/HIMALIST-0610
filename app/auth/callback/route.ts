import { type NextRequest } from 'next/server'
import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import { createClient as createServerAdmin } from "@supabase/supabase-js";

/**
 * Universal callback handler untuk menangani code dari Supabase
 * Handler ini akan exchange code dan menentukan apakah ini email confirmation atau password reset
 * 
 * Prioritas:
 * 1. Jika type parameter ada dan jelas (recovery/signup), langsung redirect
 * 2. Jika tidak, exchange code dan detect dari session properties
 */
export async function GET(request: NextRequest) {
    const { searchParams } = new URL(request.url)
    const code = searchParams.get('code')
    const type = searchParams.get('type')

    // Log untuk debugging
    console.log('[AUTH CALLBACK] code:', code ? 'present' : 'missing', 'type:', type || 'not provided', 'url:', request.url)

    if (!code) {
        redirect('/?error=missing_code')
    }

    // PRIORITY 1: Jika type parameter jelas menunjukkan recovery, langsung redirect
    if (type === 'recovery') {
        console.log('[AUTH CALLBACK] Redirecting to reset-password (type=recovery)')
        const url = new URL('/auth/reset-password', request.url)
        url.searchParams.set('code', code)
        redirect(url.toString())
    }

    // PRIORITY 2: Jika type jelas menunjukkan signup, langsung redirect ke confirm
    if (type === 'signup' || type === 'email') {
        console.log('[AUTH CALLBACK] Redirecting to confirm (type=', type, ')')
        const url = new URL('/auth/confirm', request.url)
        url.searchParams.set('code', code)
        redirect(url.toString())
    }

    // PRIORITY 3: Jika type tidak ada, exchange code dan detect dari session
    const supabase = await createClient()
    
    console.log('[AUTH CALLBACK] Exchanging code to detect session type...')
    const { data, error } = await supabase.auth.exchangeCodeForSession(code)
    
    if (error) {
        console.error('[AUTH CALLBACK] Code exchange error:', error.message)
        redirect(`/register/confirm?error=${encodeURIComponent(error.message)}`)
    }

    // Cek apakah ini recovery session
    const userEmailConfirmed = data.user?.email_confirmed_at !== null && 
                               data.user?.email_confirmed_at !== undefined
    
    const referer = request.headers.get('referer') || ''
    const isFromPasswordReset = referer.includes('reset-password') || 
                               referer.includes('forgot-password')
    
    console.log('[AUTH CALLBACK] User confirmed:', userEmailConfirmed, 'Referer:', referer)
    
    // Decision logic
    if (isFromPasswordReset) {
        console.log('[AUTH CALLBACK] Detected password reset from referer, redirecting to /reset-password')
        redirect('/reset-password')
    }
    
    if (!userEmailConfirmed) {
        // User belum confirmed, pasti ini email confirmation
        console.log('[AUTH CALLBACK] User not confirmed, handling email confirmation...')
        
        const supabaseAdmin = createServerAdmin(
            process.env.NEXT_PUBLIC_SUPABASE_URL!,
            process.env.SUPABASE_SERVICE_ROLE_KEY!
        );

        if (data.user && data.user.email) {
            try {
                const { error: updateError } = await supabaseAdmin
                    .from('waitlist')
                    .update({ status: 'confirmed' })
                    .eq('email', data.user.email)
                    .eq('status', 'pending_confirmation');

                if (updateError) {
                    console.error("[AUTH CALLBACK] Failed to update waitlist status:", updateError.message);
                } else {
                    console.log(`[AUTH CALLBACK] Waitlist status updated for: ${data.user.email}`);
                }
            } catch (e: unknown) {
                if (e instanceof Error) {
                    console.error("[AUTH CALLBACK] Exception during waitlist update:", e.message);
                }
            }
        }

        await supabase.auth.signOut();
        
        console.log('[AUTH CALLBACK] Email confirmation complete, redirecting to /register/confirmed')
        redirect('/register/confirmed')
    }
    
    // User sudah confirmed - kemungkinan besar ini password reset
    // Session sudah di-exchange, jadi langsung redirect ke halaman reset password
    console.log('[AUTH CALLBACK] User confirmed, assuming password reset - redirecting to /reset-password')
    redirect('/reset-password')
}