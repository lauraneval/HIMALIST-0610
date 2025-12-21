// Menandakan komponen ini dijalankan di sisi klien
"use client";

// Mengimpor hooks React
import { useEffect, useState } from "react";
// Mengimpor hooks navigasi dari Next.js
import { useSearchParams, useRouter } from "next/navigation";
// Mengimpor ikon Mail
import { Mail } from "lucide-react";
// Mengimpor komponen tombol kirim ulang verifikasi
import ResendVerificationButton from "@/components/ResendVerificationButton";

// Komponen Halaman Konfirmasi Pendaftaran
const SignUpConfirm = () => {
  // Hook untuk mengambil parameter URL
  const searchParams = useSearchParams();
  // Hook router untuk navigasi
  const router = useRouter();
  // State untuk pesan status
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  // State untuk indikator proses verifikasi
  const [processing, setProcessing] = useState(false);

  // Effect untuk menangani logika konfirmasi saat komponen dimuat
  useEffect(() => {
    // Jika datang dengan error dari Supabase karena PKCE (code verifier hilang / beda browser)
    const error = searchParams.get("error");
    // Cek pesan error spesifik PKCE
    if (error && error.includes("both auth code and code verifier should be non-empty")) {
      // Beri tahu user bahwa harus pakai browser yang sama
      alert(
        "Please use the same browser you used when you previously performed the verification."
      );
      // Redirect ke halaman informasi error khusus
      router.replace("/register/verification-error");
      return;
    }

    // Tangani hash dari Supabase: #access_token=...&type=signup&...
    const hash = window.location.hash;
    // Jika tidak ada hash atau hash tidak mengandung token
    if (!hash || !hash.includes("access_token")) {
      // Tidak ada hash dari Supabase, jika ada error=missing_code hilangkan saja dari URL agar lebih bersih
      if (error === "missing_code") {
        router.replace("/register/confirm");
      }
      return;
    }

    // Parse parameter dari hash
    const params = new URLSearchParams(hash.replace(/^#/, ""));
    // Ambil access_token
    const accessToken = params.get("access_token");
    // Ambil tipe verifikasi
    const type = params.get("type");

    // Validasi token dan tipe harus signup
    if (!accessToken || type !== "signup") {
      return;
    }

    // Fungsi asinkron untuk memproses konfirmasi dari hash
    const processConfirmationFromHash = async () => {
      try {
        // Set loading true
        setProcessing(true);

        // Decode JWT payload untuk ambil email dari access token
        const parts = accessToken.split(".");
        // Validasi format JWT (header.payload.signature)
        if (parts.length !== 3) {
          return;
        }
        // Decode base64url payload
        const payloadJson = atob(
          parts[1].replace(/-/g, "+").replace(/_/g, "/")
        );
        // Parse JSON payload
        const payload = JSON.parse(payloadJson) as { email?: string };

        // Validasi email ada di payload
        if (!payload.email) {
          return;
        }

        // (Opsional) cek dengan localStorage agar tetap konsisten browser yang sama
        try {
          // Ambil email dari localStorage saat signup
          const storedEmail = window.localStorage.getItem("signup_email");
          // Bandingkan email stored dengan email di token
          if (storedEmail && storedEmail !== payload.email) {
            // Set pesan error jika email tidak cocok
            setStatusMessage(
              "This verification link does not match the email used to register in this browser."
            );
            return;
          }
        } catch {
          // jika localStorage error, tetap lanjut agar user tidak terblokir sepenuhnya
        }

        // Panggil API route untuk konfirmasi manual (jika diperlukan logic tambahan)
        // Atau flow ini hanya validasi visual sebelum redirect?
        // Dalam implementasi ini sepertinya memanggil endpoint custom
        const res = await fetch("/api/auth/confirm-from-hash", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ email: payload.email }),
        });

        // Parse response
        const data = (await res.json()) as { status: string; message: string };
        // Set status message
        setStatusMessage(data.message);

        // Jika sukses
        if (data.status === "success") {
          // Jika konfirmasi berhasil, arahkan ke halaman selesai konfirmasi
          router.replace("/register/confirmed");
        }
      } catch (error) {
        // Log error
        console.error("Error processing confirmation from hash:", error);
        // Set pesan error umum
        setStatusMessage(
          "An error occurred while processing your verification. Please try again."
        );
      } finally {
        // Reset loading
        setProcessing(false);
      }
    };

    // Jalankan fungsi proses
    void processConfirmationFromHash();
  // Dependency array
  }, [router, searchParams]);

  // Render halaman
  return (
    // Container utama
    <div className="flex flex-col items-center justify-center min-h-[calc(100vh-80px)] text-center px-4 bg-[#1e1e1e] text-foreground">
      {/* Wrapper Responsif */}
      <div className="w-full max-w-[400px] flex flex-col items-center">
        {/* Ikon dengan Animasi & Ukuran Responsif */}
        <div className="mb-6 p-4 rounded-full bg-secondary/10 animate-in fade-in zoom-in duration-500">
          {/* Ukuran ikon diperbesar sedikit di desktop agar proporsional */}
          <Mail className="w-12 h-12 md:w-16 md:h-16 text-secondary" />
        </div>

        {/* Judul Responsif */}
        <h1 className="text-3xl md:text-4xl font-bold mb-4 text-foreground">
          Sign <span className="text-secondary">Up</span>
        </h1>

        {/* Sub-judul Responsif */}
        <p className="text-lg md:text-xl font-semibold mb-2 text-foreground">
          We&apos;ve Sent You a Confirmation Email
        </p>

        {/* Deskripsi */}
        <p className="text-sm text-muted-foreground">
          Please check your email inbox (and spam folder) for the confirmation
          link. You will be able to log in once the email is confirmed.
        </p>

        {/* Indikator Loading */}
        {processing && (
          <p className="mt-4 text-xs text-muted-foreground">
            Processing your verification link...
          </p>
        )}

        {/* Pesan Status */}
        {statusMessage && (
          <p className="mt-4 text-xs text-muted-foreground max-w-xs">
            {statusMessage}
          </p>
        )}

        {/* Tombol Kirim Ulang Link Verifikasi */}
        <ResendVerificationButton />
      </div>
    {/* Menutup div utama */}
    </div>
  // Menutup return
  );
// Menutup fungsi SignUpConfirm
};

// Ekspor default halaman
export default SignUpConfirm;