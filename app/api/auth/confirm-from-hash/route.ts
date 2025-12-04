import { NextRequest, NextResponse } from "next/server";
import { createClient as createServerAdmin } from "@supabase/supabase-js";

export async function POST(request: NextRequest) {
  try {
    const { email } = (await request.json()) as { email?: string };

    if (!email || !email.trim()) {
      return NextResponse.json(
        { status: "error", message: "Invalid email address." },
        { status: 400 }
      );
    }

    const supabaseAdmin = createServerAdmin(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!
    );

    const { error: updateError } = await supabaseAdmin
      .from("waitlist")
      .update({ status: "confirmed" })
      .eq("email", email.trim())
      .eq("status", "pending_confirmation");

    if (updateError) {
      console.error(
        "[CONFIRM FROM HASH] Failed to update waitlist status:",
        updateError.message
      );
      return NextResponse.json(
        {
          status: "error",
          message: "Failed to update confirmation status. Please try again.",
        },
        { status: 500 }
      );
    }

    return NextResponse.json({
      status: "success",
      message:
        "Your email has been confirmed successfully. You can now log in.",
    });
  } catch (error) {
    console.error("[CONFIRM FROM HASH] Unexpected error:", error);
    return NextResponse.json(
      {
        status: "error",
        message: "An unexpected error occurred during confirmation.",
      },
      { status: 500 }
    );
  }
}


