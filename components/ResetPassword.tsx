// Menandakan komponen ini dijalankan di sisi klien
"use client";

// Mengimpor React hooks
import { Suspense, useEffect, useState } from "react";
// Mengimpor navigation hooks dari Next.js
import { useSearchParams, useRouter } from "next/navigation";
// Mengimpor server action resetPassword
import { resetPassword } from "@/actions/auth";
// Mengimpor komponen AuthForm
import AuthForm from "./AuthForm";

// Komponen form reset password internal
function ResetPasswordForm() {
    // Hook untuk mengambil search params dari URL
    const searchParams = useSearchParams();
    // Hook router untuk navigasi
    const router = useRouter();
    // State untuk pesan error
    const [error, setError] = useState<string | null>(null);

    // Effect untuk menangkap error dari URL params
    useEffect(() => {
        // Mengambil parameter error dari URL
        const urlError = searchParams.get("error");
        // Jika ada error
        if (urlError) {
            // Set error state setelah decode
            setError(decodeURIComponent(urlError));
        // Menutup blok if
        }
    // Dependency array searchParams
    }, [searchParams]);

    // Jika ada error, tampilkan pesan error dan tombol coba lagi
    if (error) {
        return (
            <div>
                {/* Pesan error */}
                <p className="text-red-500 text-sm mb-4">{error}</p>
                {/* Tombol Try Again */}
                <button
                    onClick={() => router.push("/forgot-password")}
                    className="text-sm text-secondary hover:underline"
                >
                    Try again
                </button>
            {/* Menutup div */}
            </div>
        // Menutup return
        );
    // Menutup blok if error
    }

    // Render komponen AuthForm untuk reset password
    return (
        <AuthForm
            // Konfigurasi field password baru
            fields={[
                {
                    name: "password",
                    label: "New Password",
                    type: "password",
                    placeholder: "Password",
                    required: true,
                    minLength: 6,
                    autoComplete: "new-password",
                },
            ]}
            // Handler submit memanggil resetPassword action
            onSubmit={async (formData: FormData) => {
                return resetPassword(formData);
            }}
            // Teks tombol
            buttonText="Reset Password"
            // Path redirect setelah sukses
            redirectPath="/forgot-password/confirmed"
        />
    // Menutup return
    );
// Menutup fungsi ResetPasswordForm
}

// Komponen utama ResetPassword dengan Suspense boundary
const ResetPassword = () => {
    return (
        // Suspense untuk loading state saat parsing search params
        <Suspense fallback={<div className="text-center text-muted-foreground">Loading...</div>}>
            <ResetPasswordForm />
        </Suspense>
    // Menutup return
    );
// Menutup fungsi ResetPassword
};

// Ekspor komponen sebagai default
export default ResetPassword;
