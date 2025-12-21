// Mengimpor komponen Dashboard
import Dashboard from "@/components/Dashboard";

// Halaman Utama (Home)
export default function Home() {
    // Render halaman
    return (
        // Container utama (main tag) dengan styling flex dan padding
        <main className="flex min-h-screen flex-col items-center justify-between p-4 md:p-24">
            // Merender komponen Dashboard
            <Dashboard />
            // Menutup komponen Dashboard
        </main>
        // Menutup main
    );
    // Menutup return
}
// Menutup fungsi Home
