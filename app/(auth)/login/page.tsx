// Mengimpor komponen LoginForm
import LoginForm from "@/components/LoginForm";
// Mengimpor Link dari Next.js
import Link from "next/link";

// Halaman Login
export default function LoginPage() {
  // Render halaman
  return (
    // Container utama dengan padding dan margin top responsif
    <div className="w-full flex justify-center px-4 mt-12 md:mt-20">
      {/* Section konten dengan lebar maksimum */}
      <section className="flex flex-col w-full max-w-[400px]">
        {/* Judul Responsif */}
        <h1 className="text-3xl md:text-4xl w-full text-center font-bold mb-6">
          Login
        </h1>

        {/* Komponen Form Login */}
        <LoginForm />

        {/* Bagian Link Bawah (Sign Up & Forgot Password) */}
        <div className="mt-6 space-y-3 text-sm md:text-base">
          {/* Link ke halaman registrasi */}
          <div className="flex items-center justify-center flex-wrap">
            <span className="text-muted-foreground">Don&apos;t have an account?</span>
            <Link 
              className="font-bold ml-2 text-secondary hover:text-secondary-hover transition-colors" 
              href="/register"
            >
              Sign Up
            </Link>
          </div>
          
          {/* Link ke halaman lupa password */}
          <div className="flex items-center justify-center flex-wrap">
            <span className="text-muted-foreground">Forgot your password?</span>
            <Link 
              className="font-bold ml-2 text-secondary hover:text-secondary-hover transition-colors" 
              href="/forgot-password"
            >
              Reset Password
            </Link>
          </div>
        </div>

      {/* Menutup section */}
      </section>
    {/* Menutup div utama */}
    </div>
  // Menutup return
  );
// Menutup fungsi LoginPage
}