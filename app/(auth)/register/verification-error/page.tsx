import { Button } from "@/components/ui/button";
import Link from "next/link";

const VerificationErrorPage = () => {
  return (
    <div className="flex flex-col items-center justify-center min-h-[calc(100vh-80px)] text-center px-4 bg-[#1e1e1e] text-foreground">
      <div className="w-full max-w-[480px] flex flex-col items-center">
        <h1 className="text-2xl md:text-3xl font-bold mb-4 text-foreground">
          Verification Error
        </h1>

        <p className="text-sm md:text-base text-muted-foreground mb-4">
          For security reasons, you can only use the verification link in the
          same browser you used during signup. Please resend the verification
          email and open it again in the correct browser.
        </p>

        <Link href="/login" className="w-full">
          <Button
            size="lg"
            className="w-full bg-secondary hover:bg-secondary-hover text-foreground font-bold text-base md:text-lg py-6 rounded-full transition-transform hover:scale-105 active:scale-95"
          >
            Back to Login
          </Button>
        </Link>
      </div>
    </div>
  );
};

export default VerificationErrorPage;


