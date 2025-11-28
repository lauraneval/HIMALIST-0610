import LoginForm from "@/components/LoginForm";
import Link from "next/link";

export default function LoginPage() {
  return (
    <div className="w-full flex justify-center px-4 mt-12 md:mt-20">
      <section className="flex flex-col w-full max-w-[400px]">
        {/* Judul Responsif */}
        <h1 className="text-3xl md:text-4xl w-full text-center font-bold mb-6">
          Login
        </h1>

        <LoginForm />

        {/* Bagian Link Bawah */}
        <div className="mt-6 space-y-3 text-sm md:text-base">
          <div className="flex items-center justify-center flex-wrap">
            <span className="text-muted-foreground">Don&apos;t have an account?</span>
            <Link 
              className="font-bold ml-2 text-secondary hover:text-secondary-hover transition-colors" 
              href="/register"
            >
              Sign Up
            </Link>
          </div>
          
          <div className="flex items-center justify-center flex-wrap">
            <span className="text-muted-foreground">Forgot your password?</span>
            <Link 
              className="font-bold ml-2 text-secondary hover:text-secondary-hover transition-colors" 
              href="/forgot-password"
            >
              Reset Password
            </Link>
          </div>
        </div>

      </section>
    </div>
  );
}