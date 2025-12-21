// Mengimpor tipe NextRequest dari next/server
import { type NextRequest } from 'next/server'
// Mengimpor createClient dari utils supabase server
import { createClient } from '@/utils/supabase/server'
// Mengimpor fungsi redirect dari next/navigation
import { redirect } from 'next/navigation'
// Mengimpor createClient sebagai createServerAdmin dari supabase-js untuk admin access
import { createClient as createServerAdmin } from "@supabase/supabase-js";

/**
 * Universal callback handler untuk menangani code dari Supabase
 * Handler ini akan exchange code dan menentukan apakah ini email confirmation atau password reset
 * 
 * Prioritas:
 * 1. Jika type parameter ada dan jelas (recovery/signup), langsung redirect
 * 2. Jika tidak, exchange code dan detect dari session properties
 */
// Handler untuk GET request pada route callback
export async function GET(request: NextRequest) {
    // Mengambil searchParams dari URL request
    const { searchParams } = new URL(request.url)
    // Mengambil parameter 'code' (auth code dari Supabase)
    const code = searchParams.get('code')
    // Mengambil parameter 'type' (tipe aksi auth, misal recovery, signup, invite)
    const type = searchParams.get('type')

    // Log untuk debugging parameter yang diterima
    console.log('[AUTH CALLBACK] code:', code ? 'present' : 'missing', 'type:', type || 'not provided', 'url:', request.url)

    // Jika tidak ada code, redirect ke home dengan error
    if (!code) {
        redirect('/?error=missing_code')
    }

    // PRIORITY 1: Jika type parameter jelas menunjukkan recovery, langsung redirect ke reset password handler
    if (type === 'recovery') {
        console.log('[AUTH CALLBACK] Redirecting to reset-password (type=recovery)')
        // Buat URL baru ke /auth/reset-password dengan mempertahankan code
        const url = new URL('/auth/reset-password', request.url)
        url.searchParams.set('code', code)
        // Redirect ke handler reset password
        redirect(url.toString())
    }

    // PRIORITY 2: Jika type jelas menunjukkan signup atau email change, langsung redirect ke confirm handler
    if (type === 'signup' || type === 'email') {
        console.log('[AUTH CALLBACK] Redirecting to confirm (type=', type, ')')
        // Buat URL baru ke /auth/confirm dengan mempertahankan code
        const url = new URL('/auth/confirm', request.url)
        url.searchParams.set('code', code)
        // Redirect ke handler konfirmasi
        redirect(url.toString())
    }

    // PRIORITY 3: Jika type tidak ada, exchange code dan detect dari session (heuristic)
    // Membuat supabase client
    const supabase = await createClient()
    
    console.log('[AUTH CALLBACK] Exchanging code to detect session type...')
    // Tukar code dengan session
    const { data, error } = await supabase.auth.exchangeCodeForSession(code)
    
    // Jika terjadi error saat exchange code
    if (error) {
        console.error('[AUTH CALLBACK] Code exchange error:', error.message)
        // Redirect ke halaman konfirmasi dengan pesan error
        redirect(`/register/confirm?error=${encodeURIComponent(error.message)}`)
    }

    // Cek status user di waitlist untuk menentukan apakah ini sign up atau password reset
    // Logika:
    // - Jika user ada di waitlist dengan status 'confirmed' → password reset (user sudah pernah sign up)
    // - Jika user ada di waitlist dengan status 'pending_confirmation' → sign up (sedang confirm email)
    // - Jika user tidak ada di waitlist → sign up (user baru atau belum ada di waitlist)
    
    // Membuat instance admin client untuk akses tabel waitlist (bypass RLS)
    const supabaseAdmin = createServerAdmin(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.SUPABASE_SERVICE_ROLE_KEY!
    );
    
    // Inisialisasi status waitlist
    let waitlistStatus: string | null = null
    // Jika data user tersedia
    if (data.user && data.user.email) {
        try {
            // Query status dari tabel waitlist berdasarkan email
            const { data: waitlistData, error: waitlistError } = await supabaseAdmin
                .from('waitlist')
                .select('status')
                .eq('email', data.user.email)
                .single();
            
            // Jika data ditemukan, set waitlistStatus
            if (!waitlistError && waitlistData) {
                waitlistStatus = waitlistData.status
            }
        } catch (e: unknown) {
            // Log error jika terjadi exception saat cek waitlist
            if (e instanceof Error) {
                console.error("[AUTH CALLBACK] Error checking waitlist:", e.message);
            }
        }
    }
    
    // Cek header referer untuk indikasi asal request (reset/forgot password)
    const referer = request.headers.get('referer') || ''
    const isFromPasswordReset = referer.includes('reset-password') || 
                               referer.includes('forgot-password')
    
    // Log status deteksi
    console.log('[AUTH CALLBACK] Waitlist status:', waitlistStatus || 'not found', 'Referer:', referer)
    
    // Decision logic berdasarkan waitlist status:
    // 1. Jika referer menunjukkan password reset flow → password reset
    // 2. Jika waitlist status = 'confirmed' → password reset (user sudah pernah sign up dan confirmed)
    // 3. Jika waitlist status = 'pending_confirmation' atau tidak ada → sign up (email confirmation)
    
    // Kasus 1: Dari password reset referer
    if (isFromPasswordReset) {
        console.log('[AUTH CALLBACK] Detected password reset from referer, redirecting to /reset-password')
        redirect('/reset-password')
    }
    
    // Kasus 2: User sudah confirmed di waitlist (berarti ini reset password)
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
    
    // Jika tidak ada di waitlist tapi email sudah confirmed (dari sisi auth)
    if (!waitlistStatus && userEmailConfirmed) {
        // User tidak ada di waitlist tapi sudah confirmed
        // Kemungkinan besar ini password reset untuk user yang sign up sebelum waitlist feature
        console.log('[AUTH CALLBACK] User not in waitlist but already confirmed, assuming password reset')
        redirect('/reset-password')
    }
    
    // User tidak ada di waitlist atau status adalah 'pending_confirmation'
    // Ini berarti user sedang melakukan sign up/email confirmation
    console.log('[AUTH CALLBACK] User not in waitlist or pending confirmation, handling email confirmation (sign up)')
    
    // Handle email confirmation (sign up) - update waitlist status
    if (data.user && data.user.email) {
        try {
            // Update status menjadi confirmed di waitlist
            const { error: updateError } = await supabaseAdmin
                .from('waitlist')
                .update({ status: 'confirmed' })
                .eq('email', data.user.email)
                .eq('status', 'pending_confirmation');

            // Log hasil update
            if (updateError) {
                console.error("[AUTH CALLBACK] Failed to update waitlist status:", updateError.message);
            } else {
                console.log(`[AUTH CALLBACK] Waitlist status updated for: ${data.user.email}`);
            }
        } catch (e: unknown) {
            // Tangkap exception saat update
            if (e instanceof Error) {
                console.error("[AUTH CALLBACK] Exception during waitlist update:", e.message);
            }
        }
    }

    // Sign out user setelah konfirmasi email agar mereka harus login manual
    await supabase.auth.signOut();
    
    console.log('[AUTH CALLBACK] Email confirmation complete, redirecting to /register/confirmed')
    // Redirect ke halaman sukses konfirmasi
    redirect('/register/confirmed')
}