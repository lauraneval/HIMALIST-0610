import { type NextRequest } from 'next/server'
import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import { createAdminClient } from '@/utils/auth';

export async function GET(request: NextRequest) {
    const { searchParams } = new URL(request.url)
    const code = searchParams.get('code')
    const token = searchParams.get('token')
    const tokenHash = searchParams.get('token_hash')
    const email = searchParams.get('email')
    const flowType = searchParams.get('type') ?? 'signup'
    const next = flowType === 'recovery' ? '/reset-password' : '/register/confirmed'

    // Token-based verification (works across browsers, e.g. mobile email apps)
    if (token || tokenHash) {
        const supabaseAdmin = await createAdminClient()

        try {
            const verifyType = flowType === 'recovery' ? 'recovery' : 'signup'
            let data:
                | Awaited<ReturnType<typeof supabaseAdmin.auth.verifyOtp>>['data']
                | null = null
            let error:
                | Awaited<ReturnType<typeof supabaseAdmin.auth.verifyOtp>>['error']
                | null = null

            if (token) {
                if (!email) {
                    console.error("OTP verification error: email not provided for token flow")
                    redirect('/register/confirm?error=missing_email')
                }

                ({ data, error } = await supabaseAdmin.auth.verifyOtp({
                    type: verifyType,
                    email: email!,
                    token
                }))
            } else if (tokenHash) {
                ({ data, error } = await supabaseAdmin.auth.verifyOtp({
                    type: verifyType,
                    token_hash: tokenHash
                }))
            }

            if (error || !data?.user) {
                const message = error?.message ?? 'Verification failed'
                console.error("OTP verification error:", message)
                redirect(`/register/confirm?error=${encodeURIComponent(message)}`)
            }

            if (verifyType === 'signup' && data.user.email) {
                try {
                    const { error: updateError } = await supabaseAdmin
                        .from('waitlist')
                        .update({ status: 'confirmed' })
                        .eq('email', data.user.email)
                        .eq('status', 'pending_confirmation')

                    if (updateError) {
                        console.error("Failed to update waitlist status:", updateError.message)
                    } else {
                        console.log(`Waitlist status updated for: ${data.user.email}`)
                    }
                } catch (e: unknown) {
                    if (e instanceof Error) {
                        console.error("Exception during waitlist update:", e.message)
                    }
                }
            }

            redirect(next)
        } catch (err) {
            const message = err instanceof Error ? err.message : 'Unexpected verification error'
            console.error("OTP verification exception:", message)
            redirect(`/register/confirm?error=${encodeURIComponent(message)}`)
        }
    }

    if (!code) {
        redirect('/register/confirm?error=missing_code')
    }

    const supabaseAdmin = await createAdminClient()
    const supabase = await createClient()

    // Fallback: Exchange PKCE code for session (works when opened in same browser)
    const { data, error } = await supabase.auth.exchangeCodeForSession(code!)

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

    const { error: signOutError } = await supabase.auth.signOut();
    if (signOutError) {
        console.error("Error signing out user after confirmation:", signOutError.message);
    }

    redirect(next);
}