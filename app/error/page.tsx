"use client";

import { AlertCircle, Home, RefreshCw } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { useEffect } from "react";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Log error untuk debugging
    console.error("Error page error:", error);
  }, [error]);

  return (
    <div className="flex flex-col items-center justify-center min-h-[calc(100vh-80px)] text-center px-4 bg-[#1e1e1e] text-foreground">
      {/* Wrapper Responsif */}
      <div className="w-full max-w-[500px] flex flex-col items-center">
        {/* Ikon Error dengan Animasi */}
        <div className="mb-6 p-4 rounded-full bg-red-500/10 animate-in fade-in zoom-in duration-500">
          <AlertCircle className="w-16 h-16 md:w-20 md:h-20 text-red-500" />
        </div>

        {/* Judul Responsif */}
        <h1 className="text-3xl md:text-4xl font-bold mb-4 text-foreground">
          Oops! <span className="text-red-500">Something Went Wrong</span>
        </h1>

        {/* Deskripsi */}
        <p className="text-sm md:text-base text-muted-foreground mb-2">
          We encountered an unexpected error. Please try again or return to the home page.
        </p>

        {/* Error Details (hanya di development) */}
        {process.env.NODE_ENV === "development" && error.message && (
          <div className="mt-4 p-4 bg-red-500/10 border border-red-500/20 rounded-lg text-left w-full">
            <p className="text-xs text-red-400 font-mono break-all">
              {error.message}
            </p>
            {error.digest && (
              <p className="text-xs text-red-400/70 mt-2">
                Error ID: {error.digest}
              </p>
            )}
          </div>
        )}

        {/* Tombol Actions */}
        <div className="mt-8 flex flex-col sm:flex-row gap-4 w-full justify-center items-center">
          <Button
            onClick={reset}
            size="lg"
            variant="outline"
            className="w-full sm:w-auto bg-transparent border-2 border-secondary text-foreground font-bold text-base md:text-lg py-6 rounded-full transition-transform hover:scale-105 active:scale-95 hover:bg-secondary/10"
          >
            <RefreshCw className="w-5 h-5 mr-2" />
            Try Again
          </Button>

          <Link href="/" className="w-full sm:w-auto">
            <Button
              size="lg"
              className="w-full bg-secondary hover:bg-secondary-hover text-foreground font-bold text-base md:text-lg py-6 rounded-full transition-transform hover:scale-105 active:scale-95"
            >
              <Home className="w-5 h-5 mr-2" />
              Back to Home
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
