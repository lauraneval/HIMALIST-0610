// Mengimpor komponen SignUpForm
import SignUpForm from "@/components/SignUpForm";
// Mengimpor Link dari Next.js
import Link from "next/link";
// Mengimpor React
import React from "react";

// Memaksa rendering dinamis
export const dynamic = 'force-dynamic';

// Halaman Sign Up (Register)
const SignUp = async () => {
  // Render halaman
  return (
    // Container utama dengan styling responsif
    <div className="w-full flex justify-center px-4 mt-12 md:mt-20">
      {/* Section konten */}
      <section className="flex flex-col w-full max-w-[400px]">
        
        {/* Judul Responsif dengan highlight warna */}
        <h1 className="text-3xl md:text-4xl w-full text-center font-bold mb-6">
          Sign <span className="text-secondary">Up</span>
        </h1>
        
        {/* Komponen Form Registrasi */}
        <SignUpForm />
        
        {/* Link Bawah untuk ke halaman Login */}
        <div className="mt-6 flex items-center justify-center flex-wrap text-sm md:text-base">
          <span className="text-muted-foreground">Already have an account?</span>
          <Link 
            className="font-bold ml-2 text-secondary hover:text-secondary-hover transition-colors" 
            href="/login"
          >
            Sign In
          </Link>
        </div>

      {/* Menutup section */}
      </section>
    {/* Menutup div utama */}
    </div>
  // Menutup return
  );
// Menutup fungsi SignUp
};

// Ekspor default halaman
export default SignUp;