"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { resetPassword } from "@/actions/auth";
import AuthForm from "./AuthForm";

function ResetPasswordForm() {
    const searchParams = useSearchParams();
    const code = searchParams.get("code");

    if (!code) {
        return (
            <div>
                <p className="text-red-500 text-sm">Reset code is missing</p>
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
            onSubmit={async (formData: FormData, ...args: unknown[]) => {
                const codeArg = args[0] as string;
                return resetPassword(formData, codeArg);
            }}
            buttonText="Reset Password"
            redirectPath="/forgot-password/confirmed"
            additionalArgs={[code]}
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
