import { Button } from "@/components/ui/button";
import Link from "next/link";
import { CheckCircle } from "lucide-react"; // Impor ikon

export default function ConfirmedPage() {
    return (
        <div className="flex flex-col items-center justify-center min-h-[calc(100vh-80px)] text-center px-4 bg-[#1e1e1e] text-neutral-300">
            <CheckCircle className="w-20 h-20 text-green-500 mb-6 animate-pulse" />
            {/* Judul Utama */}
            <h1 className="text-4xl font-bold mb-4 text-foreground">
                Email Confirmed!
            </h1>
            {/* Pesan Konfirmasi */}
            <p className="text-xl font-semibold text-foreground mb-2">
                Your account is now active.
            </p>
            <p className="text-sm text-neutral-400 max-w-md mb-8">
                Your account has been successfully verified and your account can now be use. You can now log in using your credentials.
            </p>

            {/* Tombol Kembali ke Login */}
            <Link href="/login">
                <Button
                    size="lg"
                    // Menggunakan warna secondary (biasanya oranye di tema Anda)
                    className="bg-secondary hover:bg-secondary-hover text-foreground font-bold text-lg px-8 py-6 rounded-full transition-transform hover:scale-105 active:scale-95"
                >
                    Back to Login
                </Button>
            </Link>
        </div>
    );
}