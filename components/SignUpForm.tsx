"use client";

import { signUp } from "@/actions/auth";
import AuthForm from "./AuthForm";
import type { AuthResponse, ActionResponse } from "@/lib/types";

const SignUpForm = () => {
    return (
        <AuthForm
            fields={[
                {
                    name: "username",
                    label: "Username",
                    type: "text",
                    placeholder: "Username",
                    required: true,
                    minLength: 3,
                    autoComplete: "username",
                },
                {
                    name: "email",
                    label: "Email",
                    type: "email",
                    placeholder: "Email",
                    required: true,
                    autoComplete: "email",
                },
                {
                    name: "password",
                    label: "Password",
                    type: "password",
                    placeholder: "Password",
                    required: true,
                    minLength: 6,
                    autoComplete: "new-password",
                },
            ]}
            onSubmit={signUp}
            buttonText="Sign Up"
            redirectPath="/register/confirm"
            onSuccess={(result: AuthResponse | ActionResponse) => {
                // Simpan email ke localStorage agar bisa digunakan di halaman confirm
                if ("user" in result && result.user?.email) {
                    try {
                        window.localStorage.setItem(
                            "signup_email",
                            result.user.email
                        );
                    } catch (error) {
                        console.error(
                            "Failed to save signup email to localStorage:",
                            error
                        );
                    }
                }
            }}
        />
    );
};

export default SignUpForm;
