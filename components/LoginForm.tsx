// Menandakan komponen ini dijalankan di sisi klien
"use client";

// Mengimpor fungsi signIn dari actions auth
import { signIn } from "@/actions/auth";
// Mengimpor komponen generic AuthForm
import AuthForm from "./AuthForm";

// Komponen LoginForm untuk menangani proses login user
const LoginForm = () => {
    // Mengembalikan komponen AuthForm dengan konfigurasi login
    return (
        <AuthForm
            // Definisi field-field yang dibutuhkan untuk login
            fields={[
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
                    // Autocomplete browser untuk password saat ini
                    autoComplete: "current-password",
                },
            ]}
            // Fungsi yang dipanggil saat submit
            onSubmit={signIn}
            // Teks pada tombol submit
            buttonText="Login"
            // Path redirect setelah login sukses
            redirectPath="/"
        />
    // Menutup return
    );
// Menutup fungsi LoginForm
};

// Ekspor komponen LoginForm sebagai default
export default LoginForm;
