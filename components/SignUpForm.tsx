"use client";

import { signUp } from "@/actions/auth";
import AuthForm from "./AuthForm";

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
        />
    );
};

export default SignUpForm;
