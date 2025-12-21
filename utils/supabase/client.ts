// Mengimpor fungsi createBrowserClient dari paket @supabase/ssr untuk membuat client di sisi browser
import { createBrowserClient } from '@supabase/ssr'

// Mendefinisikan fungsi createClient untuk membuat instance Supabase client
export function createClient() {
    // Membuat dan mengembalikan browser client Supabase menggunakan URL dan key dari environment variables
    return createBrowserClient(
        // URL proyek Supabase (publik)
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        // Kunci anonim (publik) untuk akses Supabase
        process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!
    // Menutup pemanggilan createBrowserClient
    )
// Menutup fungsi createClient
}