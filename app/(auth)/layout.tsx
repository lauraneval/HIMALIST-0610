// Mengimpor fungsi getUserSession untuk pengecekan sesi server-side
import { getUserSession } from "@/actions/auth";

// Memaksa halaman ini dirender secara dinamis (tidak di-cache statis)
export const dynamic = 'force-dynamic';
// Mengimpor fungsi redirect dari next/navigation
import { redirect } from "next/navigation";

// Layout khusus untuk halaman autentikasi (Login/Register)
export default async function AuthLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  // Mendapatkan sesi user saat ini
  const response = await getUserSession();
  // Jika user sudah login (sesi ada)
  if(response?.user) {
    // Redirect ke halaman utama (mencegah akses halaman login/register jika sudah login)
    redirect("/");
  // Menutup blok if
  }
  // Jika belum login, render konten halaman auth
  return <>{children}</>;
// Menutup fungsi AuthLayout
}
