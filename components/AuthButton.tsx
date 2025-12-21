// Mengimpor React untuk membuat komponen
import React from "react";

// Komponen AuthButton untuk tombol submit pada form otentikasi
const AuthButton = ({
  // Prop tipe tombol (teks yang ditampilkan)
  type,
  // Prop status loading
  loading,
}: {
  // Definisi tipe props
  type: "Login" | "Sign Up" | "Reset Password" | "Forgot Password";
  loading: boolean;
}) => {
  // Mengembalikan elemen button
  return (
    // Membuat elemen button
    <button
      // Menonaktifkan tombol saat loading
      disabled={loading}
      // Tipe button submit agar men-trigger form submission
      type="submit"
      // Styling dinamis: abu-abu jika loading, warna sekunder jika aktif
      className={`${
        loading ? "bg-gray-600" : "bg-secondary"
      } rounded-md w-full px-12 py-3 text-sl font-medium text-white cursor-pointer hover:bg-secondary-hover`}
    >
      // Menampilkan teks loading atau tipe tombol
      {loading ? "Loading..." : type}
      // Menutup elemen button
    </button>
  );
  // Menutup komponen AuthButton
};

// Mengekspor komponen AuthButton sebagai default
export default AuthButton;
