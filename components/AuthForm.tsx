// Menandakan komponen ini dijalankan di sisi klien
"use client";

// Mengimpor React dan hooks yang diperlukan
import React, { useState, FormEvent } from "react";
// Mengimpor useRouter untuk navigasi
import { useRouter } from "next/navigation";
// Mengimpor komponen tombol otentikasi
import AuthButton from "./AuthButton";
// Mengimpor tipe respons dari library
import type { AuthResponse, ActionResponse } from "@/lib/types";

// Tipe data untuk field form
type AuthFormField = {
    // Nama field (name attribute input)
    name: string;
    // Label yang ditampilkan
    label: string;
    // Tipe input (text, password, email, dll)
    type: string;
    // Placeholder input
    placeholder: string;
    // Apakah wajib diisi
    required?: boolean;
    // Panjang minimal karakter
    minLength?: number;
    // Opsi autocomplete
    autoComplete?: string;
};

// Tipe teks tombol yang diizinkan
type AuthButtonType = "Login" | "Sign Up" | "Reset Password" | "Forgot Password";

// Tipe props untuk komponen AuthForm
type AuthFormProps = {
    // Array konfigurasi field form
    fields: AuthFormField[];
    // Fungsi submit handler yang mengembalikan Promise response
    onSubmit: (formData: FormData, ...args: unknown[]) => Promise<AuthResponse | ActionResponse>;
    // Teks tombol submit
    buttonText: AuthButtonType;
    // Path redirect setelah sukses (opsional)
    redirectPath?: string;
    // Argumen tambahan untuk fungsi onSubmit (opsional)
    additionalArgs?: unknown[];
    // Callback function setelah sukses (opsional)
    onSuccess?: (result: AuthResponse | ActionResponse) => void;
};

/**
 * Generic Auth Form component
 * Menghilangkan duplikasi di LoginForm, SignUpForm, ForgotPassword, ResetPassword
 */
// Komponen form otentikasi yang dapat digunakan kembali
export default function AuthForm({
    fields,
    onSubmit,
    buttonText,
    redirectPath,
    additionalArgs = [],
    onSuccess,
}: AuthFormProps) {
    // State untuk menyimpan pesan error
    const [error, setError] = useState<string | null>(null);
    // State untuk status loading
    const [loading, setLoading] = useState<boolean>(false);
    // Hook router untuk navigasi
    const router = useRouter();

    // Handler saat form disubmit
    const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
        // Mencegah reload halaman default
        event.preventDefault();
        // Set loading true
        setLoading(true);
        // Reset error
        setError(null);

        // Memulai blok try
        try {
            // Mengambil data form dari event
            const formData = new FormData(event.currentTarget);
            // Memanggil fungsi onSubmit yang di-passing lewat props
            const result = await onSubmit(formData, ...additionalArgs);

            // Jika status sukses
            if (result.status === "success") {
                // Jika ada path redirect, lakukan navigasi
                if (redirectPath) {
                    // Navigasi ke path redirect
                    router.push(redirectPath);
                }
                // Panggil callback onSuccess jika ada
                onSuccess?.(result);
            } else {
                // Set pesan error dari result atau default
                setError(result.message || "Operation failed");
            }
        } catch (err) {
            // Set pesan error umum
            setError("An unexpected error occurred");
            // Log error ke konsol
            console.error("Auth form error:", err);
        } finally {
            // Set loading false
            setLoading(false);
        }
    };

    // Render komponen
    return (
        <div>
            {/* Form element dengan handler submit */}
            <form onSubmit={handleSubmit} className="w-full flex flex-col gap-4">
                {/* Mapping setiap field konfigurasi menjadi input element */}
                {fields.map((field) => (
                    <div key={field.name}>
                        {/* Label input */}
                        <label htmlFor={field.name} className="block text-sm font-medium text-gray-200">
                            {field.label}
                        </label>
                        {/* Input element */}
                        <input
                            type={field.type}
                            placeholder={field.placeholder}
                            id={field.name}
                            name={field.name}
                            required={field.required}
                            minLength={field.minLength}
                            autoComplete={field.autoComplete}
                            className="mt-1 w-full px-4 p-2 h-10 rounded-md border border-gray-200 bg-white text-sm text-gray-700"
                        />
                    </div>
                ))}

                {/* Container tombol submit */}
                <div className="mt-4">
                    {/* Komponen tombol otentikasi */}
                    <AuthButton type={buttonText} loading={loading} />
                </div>
                {/* Menampilkan pesan error jika ada */}
                {error && <p className="text-red-500 text-sm">{error}</p>}
            </form>
        </div>
    );
}
