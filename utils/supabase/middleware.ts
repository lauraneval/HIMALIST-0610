// Mengimpor createServerClient dari @supabase/ssr untuk membuat client Supabase di middleware
import { createServerClient } from '@supabase/ssr'
// Mengimpor NextResponse dan NextRequest dari next/server untuk menangani request dan response
import { NextResponse, type NextRequest } from 'next/server'

// Mendefinisikan daftar path/rute yang dilindungi (membutuhkan login)
const protectedPaths = ['/admin', '/private', '/profile']

// Mendefinisikan fungsi asinkron updateSession untuk memperbarui sesi user di middleware
export async function updateSession(request: NextRequest) {
    // Membuat response awal menggunakan NextResponse.next() untuk meneruskan request
    let supabaseResponse = NextResponse.next({
        request,
    // Menutup objek konfigurasi
    })

    // Membuat instance Supabase server client
    const supabase = createServerClient(
        // URL Supabase
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        // Key Supabase
        process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
        {
        // Konfigurasi cookies
        cookies: {
            // Fungsi untuk mendapatkan semua cookies
            getAll() {
            // Mengambil semua cookies dari request
            return request.cookies.getAll()
            // Menutup fungsi getAll
            },
            // Fungsi untuk mengatur cookies (digunakan oleh Supabase auth)
            setAll(cookiesToSet) {
            // Mengatur cookies pada request (untuk request selanjutnya)
            cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value))
            // Membuat ulang response agar cookies baru diterapkan
            supabaseResponse = NextResponse.next({
                request,
            // Menutup objek konfigurasi response baru
            })
            // Mengatur cookies pada response (untuk dikirim ke browser)
            cookiesToSet.forEach(({ name, value, options }) =>
                supabaseResponse.cookies.set(name, value, options)
            // Menutup forEach cookiesToSet
            )
            // Menutup fungsi setAll
            },
        // Menutup objek cookies
        },
        // Menutup objek konfigurasi createServerClient
        }
    // Menutup createServerClient
    )

    // Do not run code between createServerClient and
    // supabase.auth.getUser(). A simple mistake could make it very hard to debug
    // issues with users being randomly logged out.

    // IMPORTANT: DO NOT REMOVE auth.getUser()
    // Mengambil data user dari Supabase Auth untuk memvalidasi token sesi
    // Penting untuk memanggil ini agar sesi diperbarui (refresh token) jika diperlukan
    const {
        data: { user },
    } = await supabase.auth.getUser()

    // Memeriksa apakah path saat ini termasuk dalam protectedPaths
    const isProtectedPath = protectedPaths.some(path =>
        // Cek apakah pathname request dimulai dengan salah satu protected path
        request.nextUrl.pathname.startsWith(path)
    // Menutup fungsi some
    )

    // Jika user belum login (user null) dan mencoba mengakses halaman yang dilindungi
    if (!user && isProtectedPath) {
        // ...arahkan ke halaman login
        // Mengkloning URL request saat ini
        const url = request.nextUrl.clone()
        // Mengubah path menjadi /login
        url.pathname = '/login'
        // Mengembalikan response redirect ke halaman login
        return NextResponse.redirect(url)
    // Menutup blok kondisi if
    }

    // Handle code parameter at root path (fallback for Supabase email redirects)
    // If Supabase redirects to root with code, redirect to universal callback handler
    // Mengambil parameter 'code' dari query string (biasanya dari link email)
    const code = request.nextUrl.searchParams.get('code')
    // Mengambil parameter 'type' jika ada
    const type = request.nextUrl.searchParams.get('type')
    
    // Jika ada code dan path adalah root ('/')
    if (code && request.nextUrl.pathname === '/') {
        // Redirect to universal callback handler yang akan menentukan jenisnya
        // Mengkloning URL
        const url = request.nextUrl.clone()
        // Mengubah path ke handler callback auth
        url.pathname = '/auth/callback'
        // Preserve semua query parameters (code tetap ada di URL)
        // Mengembalikan response redirect
        return NextResponse.redirect(url)
    // Menutup blok kondisi if
    }

    // Add pathname to headers for use in layouts
    // Menambahkan header kustom 'x-pathname' berisi path saat ini (berguna untuk komponen server)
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
    
    // Mengembalikan response final yang sudah dimodifikasi (termasuk cookies sesi yang diperbarui)
    return supabaseResponse
// Menutup fungsi updateSession
}