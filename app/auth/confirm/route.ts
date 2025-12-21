// Mengimpor tipe NextRequest dari next/server
import { type NextRequest } from 'next/server'
// Mengimpor createClient dari utils supabase server
import { createClient } from '@/utils/supabase/server'
// Mengimpor fungsi redirect dari next/navigation
import { redirect } from 'next/navigation'
// Mengimpor createClient untuk akses admin
import { createClient as createServerAdmin } from "@supabase/supabase-js";

// Handler GET request untuk konfirmasi auth (umumnya email confirmation)
export async function GET(request: NextRequest) {
    // Mengambil parameter dari URL
    const { searchParams } = new URL(request.url)
    // Ambil code auth
    const code = searchParams.get('code')
    // Path redirect default setelah konfirmasi
    const next = '/register/confirmed';

    // Jika tidak ada code, redirect ke error page
    if (!code) {
        redirect('/register/confirm?error=missing_code')
    }

    // Membuat instance supabase admin client
    const supabaseAdmin = createServerAdmin(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.SUPABASE_SERVICE_ROLE_KEY!
    );

    // Membuat instance supabase client biasa
    const supabase = await createClient()

    // Exchange the code for a session - this sets cookies in the browser
    // Menukar code dengan session (set cookies)
    const { data, error } = await supabase.auth.exchangeCodeForSession(code)

    // Jika terjadi error saat exchange
    if (error) {
        console.error("Auth callback (code) error:", error.message);
        
        // Cek apakah error menunjukkan ini adalah recovery session (password reset)
        // Error tertentu mungkin mengindikasikan bahwa code ini untuk recovery, bukan confirmation
        // Atau mungkin code sudah expired/used
        
        // Jika error menunjukkan ini mungkin recovery session, redirect ke reset password handler
        // Tapi kita tidak bisa exchange code lagi, jadi redirect langsung ke reset password page
        // dengan asumsi session mungkin sudah ter-set dari percobaan sebelumnya
        
        // Untuk sekarang, redirect ke error page
        redirect(`/register/confirm?error=${encodeURIComponent(error.message)}`)
    }

    // Cek apakah session yang dihasilkan adalah recovery session (password reset)
    // Recovery session biasanya memiliki karakteristik tertentu
    // Kita bisa cek dari session properties atau user metadata
    
    // Cara yang lebih reliable: cek apakah user bisa update password tanpa sign out
    // Recovery session memungkinkan update password
    
    // Alternatif: cek apakah ini adalah recovery session dengan melihat session type
    // Recovery session biasanya memiliki flag tertentu
    
    // Untuk sekarang, kita akan cek apakah user sudah confirmed sebelumnya
    // Jika sudah confirmed, kemungkinan besar ini password reset
    // Tapi ini tidak selalu akurat
    
    // Solusi yang lebih baik: cek dari session metadata atau properties
    // Jika session adalah recovery session, redirect ke reset password
    const isRecoverySession = data.session?.user?.recovery_sent_at !== undefined ||
                             (data.user?.email_confirmed_at && data.user?.email_confirmed_at !== null)
    
    // Tapi cara di atas juga tidak selalu akurat
    // Cara paling reliable adalah dengan memeriksa apakah code berasal dari password reset request
    
    // Untuk saat ini, kita akan menggunakan heuristik sederhana:
    // Jika user sudah confirmed dan code berhasil di-exchange,
    // coba lihat apakah ini recovery session dengan cara lain
    
    // Solusi yang paling praktis: biarkan handler reset-password juga bisa menerima code
    // dan cek apakah ini recovery session di sana
    
    // Tapi karena code sudah di-exchange di sini, kita perlu cara lain
    
    // Solusi terbaik: jangan exchange code di confirm jika kita tidak yakin ini confirmation
    // Tapi kita sudah exchange, jadi kita perlu lanjutkan dengan confirmation flow

    // Jika exchange berhasil dan user data ada
    if (data.user && data.user.email) {
        try {
            // Update status waitlist menjadi confirmed
            const { error: updateError } = await supabaseAdmin
                .from('waitlist')
                .update({ status: 'confirmed' })
                .eq('email', data.user.email)
                .eq('status', 'pending_confirmation');

            // Log hasil update
            if (updateError) {
                console.error("Failed to update waitlist status:", updateError.message);
            } else {
                console.log(`Waitlist status updated for: ${data.user.email}`);
            }
        } catch (e: unknown) {
            // Tangkap exception
            if (e instanceof Error) {
                console.error("Exception during waitlist update:", e.message);
            } else {
                console.error("An unknown exception occurred during waitlist update.");
            }
        }
    }

    // Sign out the user after confirmation so they need to log in
    // This is done after the session is established to ensure cookies are set
    // Logout user setelah konfirmasi agar user harus login manual
    const { error: signOutError } = await supabase.auth.signOut();
    if (signOutError) {
        console.error("Error signing out user after confirmation:", signOutError.message);
    }
    
    // redirect() throws a special error that Next.js catches - don't wrap it in try-catch
    // Redirect ke halaman sukses
    redirect(next);
}