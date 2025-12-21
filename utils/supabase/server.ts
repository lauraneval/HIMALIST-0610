// Mengimpor fungsi createServerClient dari @supabase/ssr untuk membuat client di sisi server
import { createServerClient } from '@supabase/ssr'
// Mengimpor fungsi cookies dari next/headers untuk mengakses cookies request
import { cookies } from 'next/headers'

// Mendefinisikan fungsi asinkron createClient untuk membuat instance Supabase server client
export async function createClient() {
    // Menunggu dan mendapatkan store cookies dari request saat ini
    const cookieStore = await cookies()

    // Membuat dan mengembalikan server client Supabase
    return createServerClient(
        // URL Supabase
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        // Key Supabase
        process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
        {
        // Konfigurasi cookies
        cookies: {
            // Fungsi untuk mengambil semua cookies
            getAll() {
            // Mengembalikan semua cookies dari cookieStore
            return cookieStore.getAll()
            // Menutup fungsi getAll
            },
            // Fungsi untuk mengatur cookies (digunakan oleh Supabase auth)
            setAll(cookiesToSet) {
            // Memulai blok try untuk menangani error saat set cookie
            try {
                // Iterasi setiap cookie yang perlu diset
                cookiesToSet.forEach(({ name, value, options }) =>
                // Mengatur cookie pada response menggunakan cookieStore
                cookieStore.set(name, value, options)
                // Menutup forEach
                )
            // Menangani error jika set cookie gagal
            } catch {
                // The `setAll` method was called from a Server Component.
                // This can be ignored if you have middleware refreshing
                // user sessions.
                // Mengabaikan error jika dipanggil dari Server Component (karena read-only)
            // Menutup blok try-catch
            }
            // Menutup fungsi setAll
            },
        // Menutup objek cookies
        },
        // Menutup objek konfigurasi
        }
    // Menutup createServerClient
    )
// Menutup fungsi createClient
}