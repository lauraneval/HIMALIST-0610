import { Mail } from "lucide-react";

export const dynamic = 'force-dynamic';

const SignUpConfirm = async () => {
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
          Please check your email inbox (and spam folder) for the confirmation link. You will be able to log in once the email is confirmed.
        </p>
        
      </div>
    </div>
  );
}

export default SignUpConfirm;