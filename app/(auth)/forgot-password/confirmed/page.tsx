import { Button } from "@/components/ui/button";
import Link from "next/link";
import { KeyRound } from "lucide-react";

export default function ResetSuccessPage() {
    return (
        <div className="flex flex-col items-center justify-center min-h-[calc(100vh-80px)] text-center px-4 bg-[#1e1e1e] text-neutral-300">
            <KeyRound className="w-20 h-20 text-green-500 mb-6 animate-pulse" />

            <h1 className="text-4xl font-bold mb-4 text-white">
                Password Updated!
            </h1>
            
            <p className="text-sm text-neutral-400 max-w-md mb-8">
                Your password has been successfully changed. Please log in with your new password.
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