// Menandakan komponen ini dijalankan di sisi klien
"use client";

// Mengimpor server action signUp
import { signUp } from "@/actions/auth";
// Mengimpor komponen generic AuthForm
import AuthForm from "./AuthForm";
// Mengimpor tipe AuthResponse dan ActionResponse
import type { AuthResponse, ActionResponse } from "@/lib/types";

// Komponen SignUpForm untuk pendaftaran user baru
const SignUpForm = () => {
    // Mengembalikan komponen AuthForm dengan konfigurasi sign up
    return (
        // Komponen AuthForm digunakan untuk memproses pendaftaran
        <AuthForm
            // Definisi field-field yang dibutuhkan untuk pendaftaran
            fields={[
                // Field username
                {
                    // Nama field username
                    name: "username",
                    // Label tampilan untuk username
                    label: "Username",
                    // Tipe input text
                    type: "text",
                    // Placeholder input
                    placeholder: "Username",
                    // Wajib diisi
                    required: true,
                    // Minimal panjang 3 karakter
                    minLength: 3,
                    // Autocomplete browser untuk username
                    autoComplete: "username",
                },
                // Field email
                {
                    // Nama field email
                    name: "email",
                    // Label tampilan untuk email
                    label: "Email",
                    // Tipe input email
                    type: "email",
                    // Placeholder input
                    placeholder: "Email",
                    // Wajib diisi
                    required: true,
                    // Autocomplete browser untuk email
                    autoComplete: "email",
                },
                // Field password
                {
                    // Nama field password
                    name: "password",
                    // Label tampilan untuk password
                    label: "Password",
                    // Tipe input password
                    type: "password",
                    // Placeholder input
                    placeholder: "Password",
                    // Wajib diisi
                    required: true,
                    // Minimal panjang 6 karakter
                    minLength: 6,
                    // Autocomplete browser untuk password baru
                    autoComplete: "new-password",
                },
            ]}
            // Fungsi yang dipanggil saat submit (signUp)
            onSubmit={signUp}
            // Teks pada tombol submit
            buttonText="Sign Up"
            // Path redirect setelah pendaftaran awal (menuju konfirmasi)
            redirectPath="/register/confirm"
            // Callback sukses untuk menyimpan email ke localStorage
            onSuccess={(result: AuthResponse | ActionResponse) => {
                // Simpan email ke localStorage agar bisa digunakan di halaman confirm
                // Pengecekan apakah result memiliki properti 'user' dan 'email'
                if ("user" in result && result.user?.email) {
                    try {
                        // Menyimpan email ke localStorage
                        window.localStorage.setItem(
                            "signup_email",
                            result.user.email
                        );
                    // Menangkap error jika localStorage tidak tersedia/penuh
                    } catch (error) {
                        // Log error ke konsol
                        console.error(
                            "Failed to save signup email to localStorage:",
                            error
                        );
                    // Menutup blok try-catch
                    }
                // Menutup blok if
                }
            // Menutup callback onSuccess
            }}
        />
    // Menutup return
    );
// Menutup fungsi SignUpForm
};

// Ekspor komponen SignUpForm sebagai default
export default SignUpForm;
