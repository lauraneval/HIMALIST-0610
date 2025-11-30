"use client";

import { forgotPassword } from "@/actions/auth";
import AuthForm from "./AuthForm";

const ForgotPassword = () => {
    return (
        <AuthForm
            fields={[
                {
                    name: "email",
                    label: "Email",
                    type: "email",
                    placeholder: "Email",
                    required: true,
                    autoComplete: "email",
                },
            ]}
            onSubmit={forgotPassword}
            buttonText="Forgot Password"
            redirectPath="/forgot-password/confirm"
        />
    );
};

export default ForgotPassword;
