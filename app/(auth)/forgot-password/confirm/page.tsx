import { Mail } from "lucide-react";

const ForgotPasswordConfirm = () => {
    return (
        <div className="flex flex-col items-center justify-center min-h-[calc(100vh-80px)] text-center px-4 bg-[#1e1e1e] text-foreground">
            <div className="mb-6 p-4 rounded-full bg-secondary/10">
                <Mail className="w-10 h-10 text-secondary" />
            </div>
            <h1 className="text-4xl font-bold mb-4 text-foreground">
                Forgot <span className="text-secondary">Password</span>
            </h1>
            <p className="text-xl font-semibold mb-2 text-foreground">
                Check Your Email
                </p>
            <p className="text-sm text-muted-foreground max-w-md mb-8">
                We&apos;ve sent a password reset link to your email address.
                Please check your inbox (and spam folder) and click the link to set a new password.
            </p>
        </div>
    );
};

export default ForgotPasswordConfirm;