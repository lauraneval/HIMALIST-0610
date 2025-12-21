// Mengimpor tipe NextRequest dari next/server
import { type NextRequest } from 'next/server'
// Mengimpor createClient dari utils supabase server
import { createClient } from '@/utils/supabase/server'
// Mengimpor fungsi redirect dari next/navigation
import { redirect } from 'next/navigation'

// Handler GET request untuk verifikasi kode reset password
export async function GET(request: NextRequest) {
    // Mengambil parameter dari URL
    const { searchParams } = new URL(request.url)
    // Ambil kode (token)
    const code = searchParams.get('code')
    // Path tujuan setelah verifikasi berhasil
    const next = '/reset-password'

    // Jika tidak ada kode, redirect ke halaman lupa password dengan error
    if (!code) {
        redirect('/forgot-password?error=missing_code')
    }

    // Buat client supabase
    const supabase = await createClient()

    // Exchange the code for a session - this sets cookies in the browser
    // The code is a one-time use token, so it will be consumed here
    // Tukar kode dengan sesi. Ini akan mengatur cookie di browser.
    // Kode adalah token sekali pakai, jadi akan dikonsumsi di sini.
    const { data, error } = await supabase.auth.exchangeCodeForSession(code)

    // Jika terjadi error saat pertukaran kode
    if (error) {
        console.error("Password reset code exchange error:", error.message);
        redirect(`/forgot-password?error=${encodeURIComponent(error.message)}`)
    }

    // Verify the session was established
    // Verifikasi apakah sesi berhasil dibuat
    if (!data.session) {
        redirect('/forgot-password?error=session_not_established')
    }

    // redirect() throws a special error that Next.js catches - don't wrap it in try-catch
    // Redirect to reset password page - session is now established via cookies
    // Redirect ke halaman reset password - sesi sekarang sudah terbentuk melalui cookie
    redirect(next)
}

