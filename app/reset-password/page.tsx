// Mengimpor komponen ResetPassword
import ResetPassword from "@/components/ResetPassword";

// Memaksa rendering dinamis
export const dynamic = 'force-dynamic';

// Halaman Reset Password
export default function ResetPasswordPage() {
  // Render halaman
  return (
    // Container utama
    <div className="w-full flex justify-center px-4 mt-12 md:mt-20">
      {/* Section konten */}
      <section className="flex flex-col w-full max-w-[400px]">
        {/* Judul Halaman */}
        <h1 className="text-3xl md:text-4xl w-full text-center font-bold mb-6">
          Reset Password
        </h1>
        {/* Komponen Form Reset Password */}
        <ResetPassword />
      {/* Menutup section */}
      </section>
    {/* Menutup div utama */}
    </div>
  // Menutup return
  );
// Menutup fungsi ResetPasswordPage
}

