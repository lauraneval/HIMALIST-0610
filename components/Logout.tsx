// Menandakan komponen ini dijalankan di sisi klien
"use client";
// Mengimpor fungsi signOut dari actions auth
import { signOut } from "@/actions/auth";
// Mengimpor React dan hook useState
import React, { useState } from "react";

// Komponen Logout untuk menangani proses keluar (sign out)
const Logout = () => {
  // State untuk status loading saat proses logout
  const [loading, setLoading] = useState(false);

  // Handler untuk event logout
  const handleLogout = async (event: React.FormEvent) => {
    // Mencegah reload halaman default form
    event.preventDefault();
    // Set status loading true
    setLoading(true);
    // Memanggil server action signOut
    await signOut();
    // Set status loading false (meskipun biasanya akan redirect)
    setLoading(false);
  // Menutup fungsi handleLogout
  };

  // Render komponen
  return (
    // Wrapper div dengan styling tombol
    <div className="bg-muted hover:bg-muted-foreground text-white text-sm px-4 py-2 rounded-md cursor-pointer">
      {/* Form untuk menangani submit logout */}
      <form onSubmit={handleLogout}>
        {/* Tombol submit dengan kondisi loading */}
        <button type="submit" disabled={loading}>
          {/* Teks tombol berubah tergantung status loading */}
          {loading ? "Signing Out..." : "Sign Out"}
        </button>
      {/* Menutup form */}
      </form>
    {/* Menutup div wrapper */}
    </div>
  // Menutup return
  );
// Menutup fungsi Logout
};

// Ekspor komponen Logout sebagai default
export default Logout;
