"use client";

import { useEffect, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { Mail } from "lucide-react";
import ResendVerificationButton from "@/components/ResendVerificationButton";

const SignUpConfirm = () => {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    // Jika datang dengan error dari Supabase karena PKCE (code verifier hilang / beda browser)
    const error = searchParams.get("error");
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
    if (!hash || !hash.includes("access_token")) {
      // Tidak ada hash dari Supabase, jika ada error=missing_code hilangkan saja dari URL agar lebih bersih
      if (error === "missing_code") {
        router.replace("/register/confirm");
      }
      return;
    }

    const params = new URLSearchParams(hash.replace(/^#/, ""));
    const accessToken = params.get("access_token");
    const type = params.get("type");

    if (!accessToken || type !== "signup") {
      return;
    }

    const processConfirmationFromHash = async () => {
      try {
        setProcessing(true);

        // Decode JWT payload untuk ambil email
        const parts = accessToken.split(".");
        if (parts.length !== 3) {
          return;
        }
        const payloadJson = atob(
          parts[1].replace(/-/g, "+").replace(/_/g, "/")
        );
        const payload = JSON.parse(payloadJson) as { email?: string };

        if (!payload.email) {
          return;
        }

        // (Opsional) cek dengan localStorage agar tetap konsisten browser yang sama
        try {
          const storedEmail = window.localStorage.getItem("signup_email");
          if (storedEmail && storedEmail !== payload.email) {
            setStatusMessage(
              "This verification link does not match the email used to register in this browser."
            );
            return;
          }
        } catch {
          // jika localStorage error, tetap lanjut agar user tidak terblokir sepenuhnya
        }

        const res = await fetch("/api/auth/confirm-from-hash", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ email: payload.email }),
        });

        const data = (await res.json()) as { status: string; message: string };
        setStatusMessage(data.message);

        if (data.status === "success") {
          // Jika konfirmasi berhasil, arahkan ke halaman selesai konfirmasi
          router.replace("/register/confirmed");
        }
      } catch (error) {
        console.error("Error processing confirmation from hash:", error);
        setStatusMessage(
          "An error occurred while processing your verification. Please try again."
        );
      } finally {
        setProcessing(false);
      }
    };

    void processConfirmationFromHash();
  }, [router, searchParams]);

  return (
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

        {processing && (
          <p className="mt-4 text-xs text-muted-foreground">
            Processing your verification link...
          </p>
        )}

        {statusMessage && (
          <p className="mt-4 text-xs text-muted-foreground max-w-xs">
            {statusMessage}
          </p>
        )}

        {/* Tombol Kirim Ulang Link Verifikasi */}
        <ResendVerificationButton />
      </div>
    </div>
  );
};

export default SignUpConfirm;