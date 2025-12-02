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

    // Cek status user di waitlist untuk menentukan apakah ini sign up atau password reset
    // Logika:
    // - Jika user ada di waitlist dengan status 'confirmed' → password reset (user sudah pernah sign up)
    // - Jika user ada di waitlist dengan status 'pending_confirmation' → sign up (sedang confirm email)
    // - Jika user tidak ada di waitlist → sign up (user baru atau belum ada di waitlist)
    
    const supabaseAdmin = createServerAdmin(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.SUPABASE_SERVICE_ROLE_KEY!
    );
    
    let waitlistStatus: string | null = null
    if (data.user && data.user.email) {
        try {
            const { data: waitlistData, error: waitlistError } = await supabaseAdmin
                .from('waitlist')
                .select('status')
                .eq('email', data.user.email)
                .single();
            
            if (!waitlistError && waitlistData) {
                waitlistStatus = waitlistData.status
            }
        } catch (e: unknown) {
            if (e instanceof Error) {
                console.error("[AUTH CALLBACK] Error checking waitlist:", e.message);
            }
        }
    }
    
    const referer = request.headers.get('referer') || ''
    const isFromPasswordReset = referer.includes('reset-password') || 
                               referer.includes('forgot-password')
    
    console.log('[AUTH CALLBACK] Waitlist status:', waitlistStatus || 'not found', 'Referer:', referer)
    
    // Decision logic berdasarkan waitlist status:
    // 1. Jika referer menunjukkan password reset flow → password reset
    // 2. Jika waitlist status = 'confirmed' → password reset (user sudah pernah sign up dan confirmed)
    // 3. Jika waitlist status = 'pending_confirmation' atau tidak ada → sign up (email confirmation)
    
    if (isFromPasswordReset) {
        console.log('[AUTH CALLBACK] Detected password reset from referer, redirecting to /reset-password')
        redirect('/reset-password')
    }
    
    if (waitlistStatus === 'confirmed') {
        // User sudah ada di waitlist dengan status confirmed
        // Ini berarti user sudah pernah sign up sebelumnya, jadi ini adalah password reset
        console.log('[AUTH CALLBACK] User has confirmed status in waitlist, assuming password reset')
        redirect('/reset-password')
    }
    
    // Fallback: Jika user tidak ada di waitlist tapi sudah confirmed sebelumnya
    // Ini bisa terjadi jika user sign up sebelum waitlist feature ada
    // Dalam kasus ini, kemungkinan besar ini password reset
    const userEmailConfirmed = data.user?.email_confirmed_at !== null && 
                               data.user?.email_confirmed_at !== undefined
    
    if (!waitlistStatus && userEmailConfirmed) {
        // User tidak ada di waitlist tapi sudah confirmed
        // Kemungkinan besar ini password reset untuk user yang sign up sebelum waitlist feature
        console.log('[AUTH CALLBACK] User not in waitlist but already confirmed, assuming password reset')
        redirect('/reset-password')
    }
    
    // User tidak ada di waitlist atau status adalah 'pending_confirmation'
    // Ini berarti user sedang melakukan sign up/email confirmation
    console.log('[AUTH CALLBACK] User not in waitlist or pending confirmation, handling email confirmation (sign up)')
    
    // Handle email confirmation (sign up)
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

    // Sign out the user after confirmation so they need to log in
    await supabase.auth.signOut();
    
    console.log('[AUTH CALLBACK] Email confirmation complete, redirecting to /register/confirmed')
    redirect('/register/confirmed')
}