"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { resetPassword } from "@/actions/auth";
import AuthForm from "./AuthForm";

function ResetPasswordForm() {
    const searchParams = useSearchParams();
    const router = useRouter();
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        // Check if there's an error in the URL
        const urlError = searchParams.get("error");
        if (urlError) {
            setError(decodeURIComponent(urlError));
        }
    }, [searchParams]);

    if (error) {
        return (
            <div>
                <p className="text-red-500 text-sm mb-4">{error}</p>
                <button
                    onClick={() => router.push("/forgot-password")}
                    className="text-sm text-secondary hover:underline"
                >
                    Try again
                </button>
            </div>
        );
    }

    return (
        <AuthForm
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
            onSubmit={async (formData: FormData) => {
                return resetPassword(formData);
            }}
            buttonText="Reset Password"
            redirectPath="/forgot-password/confirmed"
        />
    );
}

const ResetPassword = () => {
    return (
        <Suspense fallback={<div className="text-center text-muted-foreground">Loading...</div>}>
            <ResetPasswordForm />
        </Suspense>
    );
};

export default ResetPassword;
