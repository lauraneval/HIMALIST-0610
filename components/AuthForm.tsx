"use client";

import React, { useState, FormEvent } from "react";
import { useRouter } from "next/navigation";
import AuthButton from "./AuthButton";
import type { AuthResponse, ActionResponse } from "@/lib/types";

type AuthFormField = {
    name: string;
    label: string;
    type: string;
    placeholder: string;
    required?: boolean;
    minLength?: number;
    autoComplete?: string;
};

type AuthButtonType = "Login" | "Sign Up" | "Reset Password" | "Forgot Password";

type AuthFormProps = {
    fields: AuthFormField[];
    onSubmit: (formData: FormData, ...args: unknown[]) => Promise<AuthResponse | ActionResponse>;
    buttonText: AuthButtonType;
    redirectPath?: string;
    additionalArgs?: unknown[];
    onSuccess?: (result: AuthResponse | ActionResponse) => void;
};

/**
 * Generic Auth Form component
 * Menghilangkan duplikasi di LoginForm, SignUpForm, ForgotPassword, ResetPassword
 */
export default function AuthForm({
    fields,
    onSubmit,
    buttonText,
    redirectPath,
    additionalArgs = [],
    onSuccess,
}: AuthFormProps) {
    const [error, setError] = useState<string | null>(null);
    const [loading, setLoading] = useState<boolean>(false);
    const router = useRouter();

    const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        setLoading(true);
        setError(null);

        try {
            const formData = new FormData(event.currentTarget);
            const result = await onSubmit(formData, ...additionalArgs);

            if (result.status === "success") {
                if (redirectPath) {
                    router.push(redirectPath);
                }
                onSuccess?.(result);
            } else {
                setError(result.message || "Operation failed");
            }
        } catch (err) {
            setError("An unexpected error occurred");
            console.error("Auth form error:", err);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div>
            <form onSubmit={handleSubmit} className="w-full flex flex-col gap-4">
                {fields.map((field) => (
                    <div key={field.name}>
                        <label htmlFor={field.name} className="block text-sm font-medium text-gray-200">
                            {field.label}
                        </label>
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

                <div className="mt-4">
                    <AuthButton type={buttonText} loading={loading} />
                </div>
                {error && <p className="text-red-500 text-sm">{error}</p>}
            </form>
        </div>
    );
}

