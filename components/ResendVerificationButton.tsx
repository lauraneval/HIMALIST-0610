"use client";

import { useEffect, useState } from "react";
import { resendVerificationEmail, checkResendEligibility } from "@/actions/auth";
import type { ActionResponse } from "@/lib/types";

type EligibilityData = {
  canResend: boolean;
};

const ResendVerificationButton = () => {
  const [email, setEmail] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [canUse, setCanUse] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    // Hanya izinkan jika user datang dari browser yang sama (email tersimpan di localStorage)
    try {
      const storedEmail = window.localStorage.getItem("signup_email");

      if (!storedEmail) {
        setCanUse(false);
        setMessage(
          "You can only resend the verification link from the browser where you registered."
        );
        return;
      }

      setEmail(storedEmail);

      // Cek eligibility berdasarkan tabel waitlist dan validitas email
      const checkEligibility = async () => {
        const formData = new FormData();
        formData.append("email", storedEmail);

        const result = (await checkResendEligibility(
          formData
        )) as ActionResponse<EligibilityData>;

        if (result.status === "success" && result.data?.canResend) {
          setCanUse(true);
          setMessage(null);
        } else {
          setCanUse(false);
          setMessage(result.message);
        }
      };

      void checkEligibility();
    } catch (error) {
      console.error("Failed to read signup email from localStorage:", error);
      setCanUse(false);
      setMessage(
        "Registration data cannot be accessed in this browser. Please register again."
      );
    }
  }, []);

  const handleResend = async () => {
    if (!email || !canUse || loading) return;

    setLoading(true);
    setMessage(null);

    try {
      const formData = new FormData();
      formData.append("email", email);

      const result = (await resendVerificationEmail(
        formData
      )) as ActionResponse;

      setMessage(result.message);

      // Apapun hasilnya, setelah satu kali klik, jangan izinkan spam
      if (result.status === "success") {
        setCanUse(false);
      }
    } catch (error) {
      console.error("Error while resending verification email:", error);
      setMessage("An error occurred while resending the verification email.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mt-8 flex flex-col items-center gap-3">
      <button
        type="button"
        onClick={handleResend}
        disabled={!canUse || loading}
        className={`px-6 py-2 rounded-md text-sm font-medium transition-colors ${
          !canUse || loading
            ? "bg-gray-600 text-gray-300 cursor-not-allowed"
            : "bg-secondary text-white hover:bg-secondary-hover cursor-pointer"
        }`}
      >
        {loading ? "Sending..." : "Resend Verification Link"}
      </button>
      {message && (
        <p className="text-xs text-muted-foreground text-center max-w-xs">
          {message}
        </p>
      )}
    </div>
  );
};

export default ResendVerificationButton;


