// Mengimpor komponen Button
import { Button } from "@/components/ui/button";
// Mengimpor Link dari Next.js
import Link from "next/link";
// Mengimpor ikon KeyRound
import { KeyRound } from "lucide-react";

// Memaksa rendering dinamis
export const dynamic = 'force-dynamic';

// Halaman Sukses Reset Password
export default function ResetSuccessPage() {
  // Render halaman
  return (
    // Container utama
    <div className="flex flex-col items-center justify-center min-h-[calc(100vh-80px)] text-center px-4 bg-[#1e1e1e]">
      
      {/* Wrapper Responsif */}
      <div className="w-full max-w-[400px] flex flex-col items-center">
        
        {/* Ikon dengan Container */}
        <div className="mb-6 p-4 rounded-full bg-green-500/10 animate-in fade-in zoom-in duration-500">
          {/* Ikon Kunci */}
          <KeyRound className="w-16 h-16 md:w-20 md:h-20 text-green-500" />
        </div>

        {/* Judul Responsif */}
        <h1 className="text-3xl md:text-4xl font-bold mb-4 text-foreground">
          Password Updated!
        </h1>
        
        {/* Deskripsi */}
        <p className="text-sm text-muted-foreground mb-8">
          Your password has been successfully changed. Please log in with your new password.
        </p>

        {/* Tombol Login */}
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
// Menutup fungsi ResetSuccessPage
}