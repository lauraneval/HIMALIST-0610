// Mengimpor komponen ForgotPassword
import ForgotPassword from "@/components/ForgotPassword";

// Memaksa rendering dinamis
export const dynamic = 'force-dynamic';

// Halaman Lupa Password
export default function ForgotPasswordPage() {
  // Render halaman
  return (
    // Container utama
    <div className="w-full flex justify-center px-4 mt-12 md:mt-20">
      {/* Section konten */}
      <section className="flex flex-col w-full max-w-[400px]">
        {/* Judul Halaman */}
        <h1 className="text-3xl md:text-4xl w-full text-center font-bold mb-6">
          Forgot Password
        </h1>
        {/* Komponen Form Lupa Password */}
        <ForgotPassword />
      {/* Menutup section */}
      </section>
    {/* Menutup div utama */}
    </div>
  // Menutup return
  );
// Menutup fungsi ForgotPasswordPage
}