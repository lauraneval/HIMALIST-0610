"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { Resend } from 'resend';

import { createClient } from "@/utils/supabase/server";
import type { AuthResponse, ActionResponse } from "@/lib/types";
import { createAdminClient, requireAuth } from "@/utils/auth";

const resend = new Resend(process.env.RESEND_API_KEY);

export async function handleJoinWaitlist(formData: FormData): Promise<ActionResponse> {
    const email = formData.get('email') as string;
    const fromEmail = process.env.RESEND_FROM_EMAIL;
    const audienceId = process.env.RESEND_WAITLIST_AUDIENCE_ID;

    if (!email?.trim() || !fromEmail || !audienceId) {
        return { status: "error", message: "Konfigurasi server tidak lengkap." };
    }

    const trimmedEmail = email.trim();
    if (!trimmedEmail.includes('@') || !trimmedEmail.includes('.')) {
        return { status: "error", message: "Alamat email tidak valid." };
    }

    const supabase = await createClient();

    try {
        const { error: supabaseError } = await supabase
            .from('waitlist')
            .insert({ email: trimmedEmail, status: 'pending' });

        if (supabaseError) {
            if (supabaseError.code === '23505') {
                return { status: "warning", message: "Email ini sudah terdaftar di daftar tunggu!" };
            }
            console.error("Supabase error:", supabaseError.message);
            return { status: "error", message: "Gagal mendaftar ke waitlist." };
        }

        if (audienceId) {
            const { error: audienceError } = await resend.contacts.create({
                email: trimmedEmail,
                audienceId: audienceId,
            });

            if (audienceError) {
                console.warn("Gagal menambahkan kontak ke Resend Audience:", audienceError.message);
            }
        }

        if (fromEmail) {
            const { error: emailError } = await resend.emails.send({
                from: `HimaList <${fromEmail}>`,
                to: trimmedEmail,
                subject: "You're on the HimaList Waitlist! 🚀",
                html: `
                    <div style="font-family: sans-serif; text-align: center; padding: 20px;">
                        <h1 style="color: #ff6600;">HimaList</h1>
                        <h2>You&apos;re Officially on the Waitlist!</h2>
                        <p>Terima kasih telah mendaftar. Kami akan segera menghubungimu jika pendaftaran penuh sudah dibuka.</p>
                        <p style="font-size: 0.9em; color: #777;">Stay tuned!</p>
                    </div>
                `,
            });

            if (emailError) {
                console.warn("Gagal mengirim email konfirmasi waitlist:", emailError.message);
            }
        }

        return { status: "success", message: "Berhasil! Silakan cek email konfirmasi Anda." };
    } catch (error) {
        const errorMessage = error instanceof Error ? error.message : "Terjadi kesalahan yang tidak diketahui.";
        console.error("Error in handleJoinWaitlist:", errorMessage);
        return { status: "error", message: errorMessage };
    }
}

export async function getUserSession(): Promise<AuthResponse | null> {
    try {
        const supabase = await createClient();
        const { data, error } = await supabase.auth.getUser();
        
        if (error || !data?.user) {
            return null;
        }
        
        return { 
            status: "success", 
            message: "User session retrieved",
            user: data.user 
        };
    } catch (error) {
        console.error("Error in getUserSession:", error);
        return null;
    }
}

export async function signUp(formData: FormData): Promise<AuthResponse> {
    const supabase = await createClient();

    const credentials = {
        username: formData.get("username") as string,
        email: formData.get("email") as string,
        password: formData.get("password") as string,
    };

    if (!credentials.email?.trim() || !credentials.password || !credentials.username?.trim()) {
        return {
            status: "error",
            message: "Email, username, and password are required",
            user: null
        };
    }

    const origin = (await headers()).get("origin");
    // Use full URL with protocol, fallback to environment variable
    let baseUrl = origin || process.env.NEXT_PUBLIC_SITE_URL || '';
    
    // Ensure URL has protocol (https for production, http for local)
    if (baseUrl && !baseUrl.startsWith('http')) {
        baseUrl = `https://${baseUrl.replace(/^https?:\/\//, '')}`;
    }
    
    // Fallback if still empty
    if (!baseUrl) {
        console.warn('No base URL found, using default');
        baseUrl = 'https://himalist.site';
    }
    
    const confirmationUrl = `${baseUrl}/auth/confirm?type=signup`;

    try {
        const { error, data } = await supabase.auth.signUp({
            email: credentials.email.trim(),
            password: credentials.password,
            options: {
                data: {
                    username: credentials.username.trim(),
                },
                emailRedirectTo: confirmationUrl,
            },
        });

        if (error) {
            return {
                status: "error",
                message: error.message,
                user: null
            };
        }

        if (data?.user?.identities?.length === 0) {
            return {
                status: "error",
                message: "User with this email already exists. Please sign in instead.",
                user: null
            };
        }

        if (data.user) {
            const audienceId = process.env.RESEND_WAITLIST_AUDIENCE_ID;

            if (audienceId) {
                try {
                    const { error: waitlistError } = await supabase
                        .from('waitlist')
                        .insert({
                            email: credentials.email.trim(),
                            name: credentials.username.trim(),
                            status: 'pending_confirmation'
                        });

                    if (waitlistError && waitlistError.code !== '23505') {
                        console.warn("Error adding to waitlist table:", waitlistError.message);
                    }

                    const { error: audienceError } = await resend.contacts.create({
                        email: credentials.email.trim(),
                        audienceId: audienceId,
                    });

                    if (audienceError) {
                        console.warn("Error adding to Resend Audience:", audienceError.message);
                    }
                } catch (e) {
                    console.error("Failed to add user to waitlist/audience:", e);
                }
            }
        }

        return {
            status: "success",
            message: "Sign up successful. Please check your email to confirm your account.",
            user: data.user
        } as AuthResponse;
    } catch (error) {
        const errorMessage = error instanceof Error ? error.message : "An unexpected error occurred";
        console.error("Error in signUp:", errorMessage);
        return {
            status: "error",
            message: errorMessage,
            user: null
        };
    }
}

export async function signIn(formData: FormData): Promise<AuthResponse> {
    const supabase = await createClient();

    const credentials = {
        email: formData.get("email") as string,
        password: formData.get("password") as string,
    };

    if (!credentials.email?.trim() || !credentials.password) {
        return {
            status: "error",
            message: "Email and password are required",
            user: null
        };
    }

    try {
        const { error, data } = await supabase.auth.signInWithPassword({
            email: credentials.email.trim(),
            password: credentials.password,
        });

        if (error) {
            return {
                status: "error",
                message: error.message,
                user: null
            };
        }

        if (!data.user) {
            return {
                status: "error",
                message: "Failed to sign in",
                user: null
            };
        }

        const { data: existingUser } = await supabase
            .from("user")
            .select("*")
            .eq("email", credentials.email.trim())
            .limit(1)
            .single();

        if (!existingUser) {
            const { error: insertError } = await supabase.from("user").insert({
                email: data.user.email,
                username: data.user.user_metadata?.username || null
            });
            
            if (insertError) {
                console.error("Error creating user record:", insertError.message);
                return {
                    status: "error",
                    message: insertError.message,
                    user: null
                };
            }
        }

        revalidatePath("/", "layout");
        return {
            status: "success",
            message: "Sign in successful",
            user: data.user
        };
    } catch (error) {
        const errorMessage = error instanceof Error ? error.message : "An unexpected error occurred";
        console.error("Error in signIn:", errorMessage);
        return {
            status: "error",
            message: errorMessage,
            user: null
        };
    }
}

export async function signOut(): Promise<void> {
    const supabase = await createClient();
    const { error } = await supabase.auth.signOut();
    if (error) {
        console.error("Error signing out:", error.message);
        redirect("/error");
    }
    revalidatePath("/", "layout");
    redirect("/login");
}

export async function forgotPassword(formData: FormData): Promise<ActionResponse> {
    const email = formData.get("email") as string;

    if (!email?.trim()) {
        return { status: "error", message: "Email is required" };
    }

    try {
        // Cek status email di waitlist sebelum mengirim email reset
        const supabaseAdmin = await createAdminClient();
        const { data: waitlistData, error: waitlistError } = await supabaseAdmin
            .from('waitlist')
            .select('status')
            .eq('email', email.trim())
            .maybeSingle();

        // Jika email tidak ada di waitlist (error PGRST116 berarti tidak ditemukan)
        if (waitlistError) {
            // PGRST116 adalah error code untuk "no rows returned" di Supabase
            if (waitlistError.code === 'PGRST116' || waitlistError.message.includes('No rows')) {
                return {
                    status: "error",
                    message: "Email not registered or not found"
                };
            }
            // Error lain, log dan return generic error
            console.error("Error checking waitlist:", waitlistError.message);
            return {
                status: "error",
                message: "An error occurred while checking email. Please try again."
            };
        }

        // Jika email tidak ada di waitlist (data null)
        if (!waitlistData) {
            return {
                status: "error",
                message: "Email not registered or not found"
            };
        }

        // Jika email ada tapi status masih pending_confirmation
        if (waitlistData.status === 'pending_confirmation') {
            return {
                status: "error",
                message: "Email has been registered but not verified"
            };
        }

        // Jika email ada dan status confirmed, lanjutkan dengan reset password
        const supabase = await createClient();
        const origin = (await headers()).get("origin");
        // Use full URL with protocol, fallback to environment variable
        let baseUrl = origin || process.env.NEXT_PUBLIC_SITE_URL || '';
        
        // Ensure URL has protocol (https for production, http for local)
        if (baseUrl && !baseUrl.startsWith('http')) {
            baseUrl = `https://${baseUrl.replace(/^https?:\/\//, '')}`;
        }
        
        // Fallback if still empty
        if (!baseUrl) {
            console.warn('No base URL found, using default');
            baseUrl = 'https://himalist.site';
        }

        // Redirect langsung ke route handler reset-password yang akan exchange code
        // Gunakan URL yang jelas untuk password reset
        const resetPasswordUrl = `${baseUrl}/auth/reset-password`
        const { error } = await supabase.auth.resetPasswordForEmail(
            email.trim(),
            {
                redirectTo: resetPasswordUrl
            }
        );

        if (error) {
            return {
                status: "error",
                message: error.message
            };
        }

        return { status: "success", message: "Password reset email sent. Please check your inbox." };
    } catch (error) {
        const errorMessage = error instanceof Error ? error.message : "An unexpected error occurred";
        console.error("Error in forgotPassword:", errorMessage);
        return { status: "error", message: errorMessage };
    }
}

export async function resetPassword(formData: FormData): Promise<ActionResponse> {
    const password = formData.get("password") as string;

    if (!password || password.length < 6) {
        return { status: "error", message: "Password must be at least 6 characters long" };
    }

    try {
        const supabase = await createClient();
        
        // Verify user is authenticated (session should be established from code exchange)
        const { data: { user }, error: userError } = await supabase.auth.getUser();
        
        if (userError || !user) {
            return { 
                status: "error", 
                message: "Session expired. Please request a new password reset link." 
            };
        }

        // Update the password - the session is already established from the code exchange
        const { error } = await supabase.auth.updateUser({
            password: password
        });

        if (error) {
            return { status: "error", message: error.message };
        }

        // Sign out after password reset
        await supabase.auth.signOut();
        return { status: "success", message: "Password reset successfully. Please sign in with your new password." };
    } catch (error) {
        const errorMessage = error instanceof Error ? error.message : "An unexpected error occurred";
        console.error("Error in resetPassword:", errorMessage);
        return { status: "error", message: errorMessage };
    }
}

export async function handleUpdateUsername(formData: FormData): Promise<ActionResponse> {
    const authResult = await requireAuth();

    if (!authResult.success || !authResult.user) {
        return { status: "error", message: authResult.error };
    }

    const newUsername = formData.get('username') as string;

    if (!newUsername || newUsername.trim().length < 3) {
        return { status: "error", message: "Username must be at least 3 characters long" };
    }

    const trimmedUsername = newUsername.trim();

    try {
        const { error: updateError } = await authResult.supabase
            .from('user')
            .update({ username: trimmedUsername })
            .eq('id', authResult.user.id);

        if (updateError) {
            if (updateError.code === '23505') {
                return { status: "error", message: "Username already taken" };
            }
            console.error("Supabase update error:", updateError);
            return { status: "error", message: "Failed to update username in database" };
        }

        const supabaseAdmin = await createAdminClient();
        const { error: metaError } = await supabaseAdmin.auth.admin.updateUserById(
            authResult.user.id,
            { user_metadata: { username: trimmedUsername } }
        );

        if (metaError) {
            console.error("Supabase update metadata error:", metaError);
            return { status: "warning", message: "Username updated, but failed to sync metadata" };
        }

        revalidatePath("/profile");
        return { status: "success", message: "Username updated successfully" };
    } catch (error) {
        const errorMessage = error instanceof Error ? error.message : "An unexpected error occurred";
        console.error("Error in handleUpdateUsername:", errorMessage);
        return { status: "error", message: errorMessage };
    }
}