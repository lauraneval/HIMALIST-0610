// Mengimpor NextRequest dan NextResponse dari server Next.js
import { NextRequest, NextResponse } from "next/server";
// Mengimpor createClient untuk supabase admin (bypass RLS)
import { createClient as createServerAdmin } from "@supabase/supabase-js";

// Handler untuk POST request
export async function POST(request: NextRequest) {
  try {
    // Parsing body request untuk mendapatkan email
    const { email } = (await request.json()) as { email?: string };

    // Validasi email tidak kosong
    if (!email || !email.trim()) {
      // Kembalikan response error 400 jika email invalid
      return NextResponse.json(
        { status: "error", message: "Invalid email address." },
        { status: 400 }
      );
    }

    // Membuat instance supabase admin client
    const supabaseAdmin = createServerAdmin(
      // URL Supabase dari environment variable
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      // Service Role Key dari environment variable (HATI-HATI: Jangan expose di client!)
      process.env.SUPABASE_SERVICE_ROLE_KEY!
    );

    // Update status di tabel waitlist menjadi 'confirmed'
    // Hanya jika status sebelumnya 'pending_confirmation' dan email cocok
    const { error: updateError } = await supabaseAdmin
      .from("waitlist")
      .update({ status: "confirmed" })
      .eq("email", email.trim())
      .eq("status", "pending_confirmation");

    // Jika terjadi error saat update database
    if (updateError) {
      // Log error ke konsol server
      console.error(
        "[CONFIRM FROM HASH] Failed to update waitlist status:",
        updateError.message
      );
      // Kembalikan response error 500
      return NextResponse.json(
        {
          status: "error",
          message: "Failed to update confirmation status. Please try again.",
        },
        { status: 500 }
      );
    }

    // Jika sukses, kembalikan response sukses
    return NextResponse.json({
      status: "success",
      message:
        "Your email has been confirmed successfully. You can now log in.",
    });
  // Menangkap error yang tidak terduga
  } catch (error) {
    // Log error ke konsol
    console.error("[CONFIRM FROM HASH] Unexpected error:", error);
    // Kembalikan response error 500
    return NextResponse.json(
      {
        status: "error",
        message: "An unexpected error occurred during confirmation.",
      },
      { status: 500 }
    );
  }
}
