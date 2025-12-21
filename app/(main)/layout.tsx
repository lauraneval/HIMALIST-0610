// Mengimpor komponen Navbar
import Navbar from "@/components/Navbar"; // Impor komponen Navbar dari direktori components

// Komponen Layout Utama (MainLayout)
export default function MainLayout({ // Fungsi MainLayout menerima props children
  children, // Prop children berisi konten halaman
}: Readonly<{ children: React.ReactNode }>) { // Tipe data children adalah React.ReactNode
  // Render layout
  return ( // Fungsi return mengembalikan JSX
    // Fragment React
    <> // Fragment React digunakan untuk mengelompokkan elemen
      {/* Navbar ditampilkan di bagian atas */}
      <Navbar /> // Komponen Navbar ditampilkan di bagian atas
      {/* Konten halaman dirender di sini, dengan flex-grow agar mengisi ruang tersisa */}
      <div className="flex-grow">{children}</div> // Konten halaman dirender di sini
    {/* Menutup Fragment */}
    </>
  // Menutup return
  );
// Menutup fungsi MainLayout
}
