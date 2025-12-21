// Mengimpor createClient untuk supabase server-side
import { createClient } from "@/utils/supabase/server";

// Halaman Private (Contoh proteksi halaman)
export default async function PrivatePage() {
  // Membuat instance supabase client
  const supabase = await createClient();
  // Mengambil data user
  const { data } = await supabase.auth.getUser();
  
  // Render halaman
  return (
    // Container flex center
    <p className="flex min-h-screen flex-col items-center justify-between p-24">
      {/* Menampilkan pesan sapaan dengan username */}
      Hello, {data?.user?.user_metadata?.username}
    </p>
  // Menutup return
  );
// Menutup fungsi PrivatePage
}
