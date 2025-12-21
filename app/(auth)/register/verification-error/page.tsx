// Mengimpor komponen Button
import { Button } from "@/components/ui/button";
// Mengimpor Link dari Next.js
import Link from "next/link";

// Halaman Error Verifikasi
const VerificationErrorPage = () => {
  // Render halaman
  return (
    // Container utama
    <div className="flex flex-col items-center justify-center min-h-[calc(100vh-80px)] text-center px-4 bg-[#1e1e1e] text-foreground">
      {/* Wrapper konten */}
      <div className="w-full max-w-[480px] flex flex-col items-center">
        {/* Judul Halaman */}
        <h1 className="text-2xl md:text-3xl font-bold mb-4 text-foreground">
          Verification Error
        </h1>

        {/* Pesan Error */}
        <p className="text-sm md:text-base text-muted-foreground mb-4">
          For security reasons, you can only use the verification link in the
          same browser you used during signup. Please resend the verification
          email and open it again in the correct browser.
        </p>

        {/* Tombol Kembali ke Login */}
        <Link href="/login" className="w-full">
          <Button
            size="lg"
            className="w-full bg-secondary hover:bg-secondary-hover text-foreground font-bold text-base md:text-lg py-6 rounded-full transition-transform hover:scale-105 active:scale-95"
          >
            Back to Login
          </Button>
        </Link>
      {/* Menutup wrapper */}
      </div>
    {/* Menutup div utama */}
    </div>
  // Menutup return
  );
// Menutup fungsi VerificationErrorPage
};

// Ekspor default halaman
export default VerificationErrorPage;


