// Menandakan komponen ini dijalankan di sisi klien
"use client";

// Mengimpor fungsi forgotPassword dari actions auth
import { forgotPassword } from "@/actions/auth";
// Mengimpor komponen AuthForm
import AuthForm from "./AuthForm";

// Komponen ForgotPassword untuk menangani permintaan reset password
const ForgotPassword = () => {
    // Render komponen
    return (
        // Komponen AuthForm dengan konfigurasi untuk forgot password
        <AuthForm
            // Fields untuk form forgot password
            fields={[
                {
                    // Nama field email
                    name: "email",
                    // Label untuk field email
                    label: "Email",
                    // Tipe field email
                    type: "email",
                    // Placeholder untuk field email
                    placeholder: "Email",
                    // Field email wajib diisi
                    required: true,
                    // Autocomplete untuk field email
                    autoComplete: "email",
                },
            ]}
            // Fungsi submit untuk forgot password
            onSubmit={forgotPassword}
            // Teks tombol submit
            buttonText="Forgot Password"
            // Path redirect setelah submit
            redirectPath="/forgot-password/confirm"
        />
    // Menutup return
    );
// Menutup fungsi ForgotPassword
};

// Ekspor komponen ForgotPassword sebagai default
export default ForgotPassword;
