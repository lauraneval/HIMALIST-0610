"use client";

import { signIn } from "@/actions/auth";
import AuthForm from "./AuthForm";

const LoginForm = () => {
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
                {
                    name: "password",
                    label: "Password",
                    type: "password",
                    placeholder: "Password",
                    required: true,
                    autoComplete: "current-password",
                },
            ]}
            onSubmit={signIn}
            buttonText="Login"
            redirectPath="/"
        />
    );
};

export default LoginForm;
