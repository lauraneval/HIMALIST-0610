import { type NextRequest } from 'next/server'
import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import { createClient as createServerAdmin } from "@supabase/supabase-js";

export async function GET(request: NextRequest) {
    const { searchParams } = new URL(request.url)
    const code = searchParams.get('code')
    const next = '/register/confirmed';

    if (!code) {
        redirect('/register/confirm?error=missing_code')
    }

    const supabaseAdmin = createServerAdmin(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.SUPABASE_SERVICE_ROLE_KEY!
    );

    const supabase = await createClient()

    // Exchange the code for a session - this sets cookies in the browser
    const { data, error } = await supabase.auth.exchangeCodeForSession(code)

    if (error) {
        console.error("Auth callback (code) error:", error.message);
        redirect(`/register/confirm?error=${encodeURIComponent(error.message)}`)
    }

    if (data.user && data.user.email) {
        try {
            const { error: updateError } = await supabaseAdmin
                .from('waitlist')
                .update({ status: 'confirmed' })
                .eq('email', data.user.email)
                .eq('status', 'pending_confirmation');

            if (updateError) {
                console.error("Failed to update waitlist status:", updateError.message);
            } else {
                console.log(`Waitlist status updated for: ${data.user.email}`);
            }
        } catch (e: unknown) {
            if (e instanceof Error) {
                console.error("Exception during waitlist update:", e.message);
            } else {
                console.error("An unknown exception occurred during waitlist update.");
            }
        }
    }

    // Sign out the user after confirmation so they need to log in
    // This is done after the session is established to ensure cookies are set
    const { error: signOutError } = await supabase.auth.signOut();
    if (signOutError) {
        console.error("Error signing out user after confirmation:", signOutError.message);
    }
    
    // redirect() throws a special error that Next.js catches - don't wrap it in try-catch
    redirect(next);
}