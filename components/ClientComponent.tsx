// Menandakan komponen ini dijalankan di sisi klien
"use client";

// Mengimpor fungsi createClient untuk Supabase client-side
import { createClient } from "@/utils/supabase/client";
// Mengimpor tipe User dari supabase-js
import { User } from "@supabase/supabase-js";
// Mengimpor hooks React
import { useEffect, useState } from "react";

// Komponen ClientComponent untuk menampilkan email user
export default function ClientComponent() {
  // State untuk menyimpan data user
  const [user, setUser] = useState<User | null>(null); // Inisialisasi state user dengan nilai awal null

  // Hook useEffect untuk mengambil data user saat komponen di-mount
  useEffect(() => {
    // Fungsi asinkron untuk mengambil user
    async function getUser() {
      // Membuat instance Supabase client
      const supabase = createClient(); // Membuat instance Supabase client
      // Mengambil data user dari auth
      const { data, error } = await supabase.auth.getUser(); // Mengambil data user dari auth
      // Jika terjadi error atau user tidak ada
      if (error || !data?.user){ // Cek error atau user tidak ada
        // Log pesan ke konsol
        console.log("User not logged in"); // Log pesan ke konsol
      // Jika sukses
      } else {
        // Update state user
        setUser(data?.user); // Update state user
      // Menutup blok if-else
      }
    // Menutup fungsi getUser
    }
    // Memanggil fungsi getUser
    getUser(); // Memanggil fungsi getUser
  // Dependency array kosong, hanya jalan sekali saat mount
  }, []); // Dependency array kosong

  // Merender email user dalam elemen h2
  return <h2>{user?.email}</h2>; // Merender email user dalam elemen h2
// Menutup komponen ClientComponent
}
