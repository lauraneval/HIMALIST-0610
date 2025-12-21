// Mengimpor ikon Mail
import { Mail } from "lucide-react";

// Memaksa rendering dinamis
export const dynamic = 'force-dynamic';

// Halaman Konfirmasi Lupa Password (Instruksi cek email)
const ForgotPasswordConfirm = () => {
  // Render halaman
  return (
    // Container utama
    <div className="flex flex-col items-center justify-center min-h-[calc(100vh-80px)] text-center px-4 bg-[#1e1e1e] text-foreground">
      
      {/* Wrapper Responsif */}
      <div className="w-full max-w-[400px] flex flex-col items-center">
        
        {/* Ikon dengan Container */}
        <div className="mb-6 p-4 rounded-full bg-secondary/10 animate-in fade-in zoom-in duration-500">
          {/* Ikon Mail */}
          <Mail className="w-12 h-12 md:w-16 md:h-16 text-secondary" />
        </div>

        {/* Judul Responsif */}
        <h1 className="text-3xl md:text-4xl font-bold mb-4 text-foreground">
          Forgot <span className="text-secondary">Password</span>
        </h1>

        {/* Sub-judul */}
        <p className="text-lg md:text-xl font-semibold mb-2 text-foreground">
          Check Your Email
        </p>

        {/* Deskripsi */}
        <p className="text-sm text-muted-foreground mb-8">
          We&apos;ve sent a password reset link to your email address.
          Please check your inbox (and spam folder) and click the link to set a new password.
        </p>
      {/* Menutup wrapper */}
      </div>
    {/* Menutup div utama */}
    </div>
  // Menutup return
  );
// Menutup fungsi ForgotPasswordConfirm
};

// Ekspor default halaman
export default ForgotPasswordConfirm;