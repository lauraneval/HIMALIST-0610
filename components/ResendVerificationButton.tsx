// Menandakan komponen ini dijalankan di sisi klien
"use client";

// Mengimpor hook useEffect dan useState dari React
import { useEffect, useState } from "react";
// Mengimpor server actions untuk resend verification
import { resendVerificationEmail, checkResendEligibility } from "@/actions/auth";
// Mengimpor tipe ActionResponse dari library types
import type { ActionResponse } from "@/lib/types";

// Definisi tipe data eligibility
type EligibilityData = {
  // Status apakah user boleh mengirim ulang email
  canResend: boolean;
// Menutup definisi tipe
};

// Komponen tombol Resend Verification Email
const ResendVerificationButton = () => {
  // State untuk menyimpan email user
  const [email, setEmail] = useState<string | null>(null);
  // State untuk status loading
  const [loading, setLoading] = useState(false);
  // State untuk status apakah tombol bisa digunakan
  const [canUse, setCanUse] = useState(false);
  // State untuk pesan status
  const [message, setMessage] = useState<string | null>(null);

  // Effect yang berjalan saat komponen mount
  useEffect(() => {
    // Blok try-catch untuk menangani error localStorage
    try {
      // Mengambil email yang tersimpan di localStorage saat signup
      const storedEmail = window.localStorage.getItem("signup_email");

      // Jika email tidak ditemukan di localStorage
      if (!storedEmail) {
        // Set canUse false
        setCanUse(false);
        // Tampilkan pesan bahwa hanya bisa resend dari browser yang sama
        setMessage(
          "You can only resend the verification link from the browser where you registered."
        );
        // Keluar dari fungsi
        return;
      // Menutup blok if
      }

      // Set state email dengan email dari localStorage
      setEmail(storedEmail);

      // Fungsi async untuk cek eligibility
      const checkEligibility = async () => {
        // Membuat FormData baru
        const formData = new FormData();
        // Menambahkan email ke FormData
        formData.append("email", storedEmail);

        // Memanggil server action checkResendEligibility
        const result = (await checkResendEligibility(
          formData
        )) as ActionResponse<EligibilityData>;

        // Jika status sukses dan canResend true
        if (result.status === "success" && result.data?.canResend) {
          // Set canUse true
          setCanUse(true);
          // Kosongkan pesan
          setMessage(null);
        // Jika tidak eligible
        } else {
          // Set canUse false
          setCanUse(false);
          // Tampilkan pesan dari server
          setMessage(result.message);
        // Menutup blok if-else
        }
      // Menutup fungsi checkEligibility
      };

      // Jalankan fungsi checkEligibility (void operator untuk menandakan promise diabaikan)
      void checkEligibility();
    // Menangkap error
    } catch (error) {
      // Log error ke console
      console.error("Failed to read signup email from localStorage:", error);
      // Set canUse false
      setCanUse(false);
      // Tampilkan pesan error umum
      setMessage(
        "Registration data cannot be accessed in this browser. Please register again."
      );
    // Menutup blok try-catch
    }
  // Dependency array kosong, effect berjalan sekali
  }, []);

  // Handler untuk tombol resend
  const handleResend = async () => {
    // Cek kondisi sebelum eksekusi (email ada, boleh digunakan, tidak sedang loading)
    if (!email || !canUse || loading) return;

    // Set loading true
    setLoading(true);
    // Kosongkan pesan
    setMessage(null);

    // Blok try-catch untuk proses resend
    try {
      // Buat FormData baru
      const formData = new FormData();
      // Append email
      formData.append("email", email);

      // Panggil server action resendVerificationEmail
      const result = (await resendVerificationEmail(
        formData
      )) as ActionResponse;

      // Set pesan dari hasil response
      setMessage(result.message);

      // Jika sukses mengirim
      if (result.status === "success") {
        // Matikan tombol agar tidak spam
        setCanUse(false);
      // Menutup blok if
      }
    // Menangkap error
    } catch (error) {
      // Log error ke console
      console.error("Error while resending verification email:", error);
      // Tampilkan pesan error umum
      setMessage("An error occurred while resending the verification email.");
    // Finally block
    } finally {
      // Set loading false
      setLoading(false);
    // Menutup blok try-catch-finally
    }
  // Menutup fungsi handleResend
  };

  // Render komponen
  return (
    // Container flex column
    <div className="mt-8 flex flex-col items-center gap-3">
      {/* Tombol Resend */}
      <button
        type="button"
        onClick={handleResend}
        // Disabled jika tidak bisa digunakan atau sedang loading
        disabled={!canUse || loading}
        // Class styling dinamis
        className={`px-6 py-2 rounded-md text-sm font-medium transition-colors ${
          !canUse || loading
            ? "bg-gray-600 text-gray-300 cursor-not-allowed"
            : "bg-secondary text-white hover:bg-secondary-hover cursor-pointer"
        }`}
      >
        {/* Teks tombol tergantung status loading */}
        {loading ? "Sending..." : "Resend Verification Link"}
      </button>
      {/* Tampilkan pesan jika ada */}
      {message && (
        <p className="text-xs text-muted-foreground text-center max-w-xs">
          {message}
        </p>
      // Menutup blok pesan
      )}
    {/* Menutup container */}
    </div>
  // Menutup return
  );
// Menutup fungsi ResendVerificationButton
};

// Ekspor komponen sebagai default
export default ResendVerificationButton;


