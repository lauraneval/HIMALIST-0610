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
    
    try {
        console.log('[AUTH CALLBACK] Exchanging code to detect session type...')
        const { data, error } = await supabase.auth.exchangeCodeForSession(code)
        
        if (error) {
            console.error('[AUTH CALLBACK] Code exchange error:', error.message)
            redirect(`/register/confirm?error=${encodeURIComponent(error.message)}`)
        }

        // Cek apakah ini recovery session dengan cara yang lebih reliable
        // Recovery session biasanya terjadi ketika:
        // 1. User sudah confirmed sebelumnya (email_confirmed_at sudah ada)
        // 2. Code berasal dari password reset request
        
        const userEmailConfirmed = data.user?.email_confirmed_at !== null && 
                                   data.user?.email_confirmed_at !== undefined
        
        // Heuristik: Jika user sudah confirmed, kemungkinan besar ini password reset
        // karena email confirmation biasanya untuk user yang belum confirmed
        // TAPI: Ini tidak selalu akurat, jadi kita perlu cara lain
        
        // Cara yang lebih baik: Cek dari referer atau request metadata
        const referer = request.headers.get('referer') || ''
        const isFromPasswordReset = referer.includes('reset-password') || 
                                   referer.includes('forgot-password')
        
        console.log('[AUTH CALLBACK] User confirmed:', userEmailConfirmed, 'Referer:', referer)
        
        // Decision logic:
        // - Jika referer menunjukkan password reset flow → password reset
        // - Jika user sudah confirmed DAN tidak ada indikasi signup baru → kemungkinan password reset
        // - Jika user belum confirmed → email confirmation
        // - Default → email confirmation (konservatif)
        
        if (isFromPasswordReset) {
            console.log('[AUTH CALLBACK] Detected password reset from referer, redirecting to reset-password')
            redirect('/reset-password')
        }
        
        // Jika user sudah confirmed, coba asumsi ini password reset
        // Tapi kita perlu lebih hati-hati karena user bisa confirm email setelah signup
        // Untuk sekarang, kita akan default ke email confirmation jika tidak yakin
        // User bisa request password reset lagi jika ini salah
        
        if (!userEmailConfirmed) {
            // User belum confirmed, pasti ini email confirmation
            console.log('[AUTH CALLBACK] User not confirmed, handling email confirmation')
        } else {
            // User sudah confirmed - bisa jadi password reset atau re-confirmation
            // Karena tidak ada cara yang 100% akurat, kita akan default ke password reset
            // karena lebih umum untuk user yang sudah confirmed
            console.log('[AUTH CALLBACK] User confirmed, assuming password reset')
            redirect('/reset-password')
        }

        // Handle email confirmation
        console.log('[AUTH CALLBACK] Handling email confirmation...')
        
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

        // Sign out the user after confirmation so they need to log in
        await supabase.auth.signOut();
        
        console.log('[AUTH CALLBACK] Email confirmation complete, redirecting to /register/confirmed')
        redirect('/register/confirmed')
        
    } catch (error) {
        console.error("[AUTH CALLBACK] Unexpected error:", error)
        redirect(`/register/confirm?error=${encodeURIComponent('Unexpected error occurred')}`)
    }
}