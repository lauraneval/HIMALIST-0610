import SignUpForm from "@/components/SignUpForm";
import Link from "next/link";
import React from "react";

export const dynamic = 'force-dynamic';

const SignUp = async () => {
  return (
    <div className="w-full flex justify-center px-4 mt-12 md:mt-20">
      <section className="flex flex-col w-full max-w-[400px]">
        
        {/* Judul Responsif */}
        <h1 className="text-3xl md:text-4xl w-full text-center font-bold mb-6">
          Sign <span className="text-secondary">Up</span>
        </h1>
        
        <SignUpForm />
        
        {/* Link Bawah */}
        <div className="mt-6 flex items-center justify-center flex-wrap text-sm md:text-base">
          <span className="text-muted-foreground">Already have an account?</span>
          <Link 
            className="font-bold ml-2 text-secondary hover:text-secondary-hover transition-colors" 
            href="/login"
          >
            Sign In
          </Link>
        </div>

      </section>
    </div>
  );
};

export default SignUp;