import { type NextRequest } from 'next/server'
import { redirect } from 'next/navigation'

/**
 * Universal callback handler untuk menangani code dari Supabase
 * Handler ini akan menentukan apakah code untuk email confirmation atau password reset
 * berdasarkan type parameter yang dikirim Supabase
 * 
 * Supabase seharusnya mengirim type parameter:
 * - type=recovery: password reset
 * - type=signup atau tidak ada: email confirmation
 */
export async function GET(request: NextRequest) {
    const { searchParams } = new URL(request.url)
    const code = searchParams.get('code')
    const type = searchParams.get('type')

    // Log untuk debugging
    console.log('Callback handler - code:', code ? 'present' : 'missing', 'type:', type || 'not provided')

    if (!code) {
        redirect('/?error=missing_code')
    }

    // Supabase seharusnya mengirim type parameter untuk membedakan jenis code
    // Jika type=recovery, ini adalah password reset
    if (type === 'recovery') {
        console.log('Redirecting to reset-password (type=recovery)')
        const url = new URL('/auth/reset-password', request.url)
        url.searchParams.set('code', code)
        redirect(url.toString())
    }

    // Untuk semua kasus lain (type=signup, type=email, atau tidak ada type):
    // Anggap sebagai email confirmation
    // Default ke email confirmation karena lebih umum
    console.log('Redirecting to confirm (default or type=', type || 'none', ')')
    const url = new URL('/auth/confirm', request.url)
    url.searchParams.set('code', code)
    if (type) {
        url.searchParams.set('type', type)
    }
    redirect(url.toString())
}
