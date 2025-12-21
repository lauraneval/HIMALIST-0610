"use server"; // Menandakan bahwa semua fungsi di file ini berjalan di sisi server (Server Actions)

import { revalidatePath } from "next/cache"; // Mengimpor fungsi untuk refresh cache halaman tertentu
import { redirect } from "next/navigation"; // Mengimpor fungsi untuk pengalihan (redirect) halaman
import { headers } from "next/headers"; // Mengimpor fungsi untuk mengakses HTTP headers
import { Resend } from 'resend'; // Mengimpor library Resend untuk pengiriman email

import { createClient } from "@/utils/supabase/server"; // Mengimpor pembuat client Supabase versi server
import type { AuthResponse, ActionResponse } from "@/lib/types"; // Mengimpor tipe data response untuk autentikasi
import { createAdminClient, requireAuth } from "@/utils/auth"; // Mengimpor fungsi akses admin dan proteksi auth

const resend = new Resend(process.env.RESEND_API_KEY); // Inisialisasi library email Resend dengan API Key

// Fungsi untuk mengambil data sesi pengguna yang sedang login
export async function getUserSession(): Promise<AuthResponse | null> {
    try { // Memulai blok percobaan
        const supabase = await createClient(); // Membuat instance client Supabase
        const { data, error } = await supabase.auth.getUser(); // Mengambil data user dari Supabase Auth
        
        if (error || !data?.user) { // Jika terjadi error atau user tidak ditemukan
            return null; // Mengembalikan null (tidak ada sesi)
        }
        
        return { // Jika berhasil, mengembalikan objek sukses
            status: "success", 
            message: "User session retrieved",
            user: data.user 
        };
    } catch (error) { // Blok jika terjadi error tak terduga
        console.error("Error in getUserSession:", error); // Mencatat error ke konsol server
        return null; // Mengembalikan null
    }
}

// Fungsi untuk mendaftarkan akun baru (Sign Up)
export async function signUp(formData: FormData): Promise<AuthResponse> {
    const supabase = await createClient(); // Inisialisasi client Supabase

    const credentials = { // Mengambil data kredensial dari objek FormData
        username: formData.get("username") as string, // Mengambil input username
        email: formData.get("email") as string, // Mengambil input email
        password: formData.get("password") as string, // Mengambil input password
    };

    if (!credentials.email?.trim() || !credentials.password || !credentials.username?.trim()) { // Validasi input kosong
        return { // Mengembalikan pesan error jika ada field yang belum diisi
            status: "error",
            message: "Email, username, and password are required",
            user: null
        };
    }

    const origin = (await headers()).get("origin"); // Mengambil domain asal permintaan (origin)
    let baseUrl = origin || process.env.NEXT_PUBLIC_SITE_URL || ''; // Menentukan base URL aplikasi
    
    if (baseUrl && !baseUrl.startsWith('http')) { // Memastikan URL memiliki protokol (http/https)
        baseUrl = `https://${baseUrl.replace(/^https?:\/\//, '')}`; // Menambahkan protokol https secara paksa
    }
    
    if (!baseUrl) { // Jika base URL tetap tidak ditemukan
        console.warn('No base URL found, using default'); // Memberi peringatan di konsol
        baseUrl = 'https://himalist.site'; // Menggunakan domain default sebagai fallback
    }
    
    const confirmationUrl = `${baseUrl}/auth/confirm`; // Menyusun URL untuk konfirmasi email

    try { // Blok percobaan pendaftaran
        const { error, data } = await supabase.auth.signUp({ // Menjalankan proses Sign Up di Supabase
            email: credentials.email.trim(), // Menggunakan email yang sudah di-trim
            password: credentials.password, // Menggunakan password
            options: { // Opsi tambahan
                data: { // Menyimpan data tambahan ke metadata user
                    username: credentials.username.trim(), // Menyimpan username
                },
                emailRedirectTo: confirmationUrl, // URL tujuan setelah user klik link email
            },
        });

        if (error) { // Jika pendaftaran gagal di sisi Supabase
            return { // Mengembalikan pesan error dari Supabase
                status: "error",
                message: error.message,
                user: null
            };
        }

        if (data?.user?.identities?.length === 0) { // Jika user sudah terdaftar (identitas kosong)
            return { // Mengembalikan pesan error bahwa email sudah ada
                status: "error",
                message: "User with this email already exists. Please sign in instead.",
                user: null
            };
        }

        if (data.user) { // Jika user berhasil dibuat
            const audienceId = process.env.RESEND_WAITLIST_AUDIENCE_ID; // Mengambil ID grup audience Resend

            if (audienceId) { // Jika fitur waitlist dikonfigurasi
                try { // Blok percobaan pendaftaran ke database internal
                    const { error: waitlistError } = await supabase
                        .from('waitlist') // Menyimpan data ke tabel waitlist
                        .insert({ // Masukkan data baru
                            email: credentials.email.trim(), // Email pendaftar
                            name: credentials.username.trim(), // Nama pendaftar
                            status: 'pending_confirmation' // Status awal verifikasi
                        });

                    if (waitlistError && waitlistError.code !== '23505') { // Jika error bukan karena duplikat
                        console.warn("Error adding to waitlist table:", waitlistError.message); // Log peringatan
                    }

                    const { error: audienceError } = await resend.contacts.create({ // Sinkronisasi ke kontak Resend
                        email: credentials.email.trim(), // Email kontak
                        audienceId: audienceId, // ID grup audience Resend
                    });

                    if (audienceError) { // Jika penambahan ke Resend gagal
                        console.warn("Error adding to Resend Audience:", audienceError.message); // Log peringatan
                    }
                } catch (e) { // Blok tangkap error waitlist
                    console.error("Failed to add user to waitlist/audience:", e); // Log error fatal
                }
            }
        }

        return { // Berhasil, menginstruksikan user untuk cek email
            status: "success",
            message: "Sign up successful. Please check your email to confirm ваour account.",
            user: data.user
        } as AuthResponse;
    } catch (error) { // Blok tangkap error global
        const errorMessage = error instanceof Error ? error.message : "An unexpected error occurred"; // Format pesan error
        console.error("Error in signUp:", errorMessage); // Log error ke konsol
        return { // Mengembalikan response error
            status: "error",
            message: errorMessage,
            user: null
        };
    }
}

// Fungsi untuk masuk (Sign In)
export async function signIn(formData: FormData): Promise<AuthResponse> {
    const supabase = await createClient(); // Inisialisasi client Supabase

    const credentials = { // Mengambil data dari form
        email: formData.get("email") as string, // Input email
        password: formData.get("password") as string, // Input password
    };

    if (!credentials.email?.trim() || !credentials.password) { // Validasi input kosong
        return { // Error jika kosong
            status: "error",
            message: "Email and password are required",
            user: null
        };
    }

    try { // Blok percobaan login
        const supabaseAdmin = await createAdminClient(); // Client admin untuk bypass RLS (cek status waitlist)
        const { data: waitlistData, error: waitlistError } = await supabaseAdmin
            .from('waitlist') // Cek status user di tabel waitlist
            .select('status') // Pilih kolom status
            .eq('email', credentials.email.trim()) // Berdasarkan email
            .maybeSingle(); // Ambil record tunggal

        if (waitlistError) { // Jika query database error
            if (waitlistError.code === 'PGRST116' || waitlistError.message.includes('No rows')) { // Jika tidak terdaftar
                return { // Meminta user mendaftar dulu
                    status: "error",
                    message: "User not found please sign up first.",
                    user: null
                };
            }
            console.error("Error checking waitlist on signIn:", waitlistError.message); // Log error DB
            return { // Error sistem
                status: "error",
                message: "An error occurred while checking ваour account. Please try again.",
                user: null
            };
        }

        if (!waitlistData) { // Jika data null (tidak ditemukan)
            return { // Error user tidak ada
                status: "error",
                message: "User not found please sign up first.",
                user: null
            };
        }

        if (waitlistData.status === 'pending_confirmation') { // Jika email belum dikonfirmasi
            return { // Minta user verifikasi dulu
                status: "error",
                message: "Your account has not been verified yet. Please check ваour email.",
                user: null
            };
        }

        const { error, data } = await supabase.auth.signInWithPassword({ // Eksekusi login password di Supabase
            email: credentials.email.trim(), // Kirim email
            password: credentials.password, // Kirim password
        });

        if (error) { // Jika login gagal (password salah/email salah)
            return { // Mengembalikan pesan error dari Supabase
                status: "error",
                message: error.message,
                user: null
            };
        }

        if (!data.user) { // Jika sesi user tidak terbentuk
            return { status: "error", message: "Failed to sign in", user: null }; // Error login
        }

        const { data: existingUser } = await supabase // Sinkronisasi data ke tabel profil publik 'user'
            .from("user") // Tabel profil user
            .select("*") // Pilih semua kolom
            .eq("email", credentials.email.trim()) // Cari berdasarkan email
            .limit(1) // Ambil 1 data
            .single(); // Format sebagai objek tunggal

        if (!existingUser) { // Jika data profil belum ada di database publik
            const { error: insertError } = await supabase.from("user").insert({ // Masukkan data baru
                email: data.user.email, // Ambil email dari sesi
                username: data.user.user_metadata?.username || null // Ambil username dari metadata
            });
            
            if (insertError) { // Jika gagal menyimpan profil
                console.error("Error creating user record:", insertError.message); // Log error
                return { status: "error", message: insertError.message, user: null }; // Kembalikan error
            }
        }

        revalidatePath("/", "layout"); // Memperbarui cache layout agar navbar/status login terupdate
        return { // Berhasil login
            status: "success",
            message: "Sign in successful",
            user: data.user
        };
    } catch (error) { // Tangkap error global
        const errorMessage = error instanceof Error ? error.message : "An unexpected error occurred"; // Format pesan
        console.error("Error in signIn:", errorMessage); // Log error ke konsol
        return { status: "error", message: errorMessage, user: null }; // Return error response
    }
}

// Fungsi untuk Keluar (Sign Out)
export async function signOut(): Promise<void> {
    const supabase = await createClient(); // Inisialisasi client Supabase
    const { error } = await supabase.auth.signOut(); // Menghapus sesi login di Supabase
    if (error) { // Jika terjadi error saat logout
        console.error("Error signing out:", error.message); // Log pesan error
        redirect("/error"); // Alihkan ke halaman error
    }
    revalidatePath("/", "layout"); // Reset cache global
    redirect("/login"); // Alihkan user ke halaman login
}

// Fungsi Lupa Password
export async function forgotPassword(formData: FormData): Promise<ActionResponse> {
    const email = formData.get("email") as string; // Mengambil input email

    if (!email?.trim()) { // Validasi email kosong
        return { status: "error", message: "Email is required" }; // Error jika kosong
    }

    try { // Blok percobaan
        const supabaseAdmin = await createAdminClient(); // Client admin untuk pengecekan database
        const { data: waitlistData, error: waitlistError } = await supabaseAdmin
            .from('waitlist') // Cek status di tabel waitlist
            .select('status') // Pilih kolom status
            .eq('email', email.trim()) // Filter email
            .maybeSingle(); // Ambil satu data

        if (waitlistError) { // Tangani error database
            if (waitlistError.code === 'PGRST116' || waitlistError.message.includes('No rows')) { // Jika tak ditemukan
                return { status: "error", message: "Email not registered or not found" }; // Email tidak terdaftar
            }
            console.error("Error checking waitlist:", waitlistError.message); // Log error teknis
            return { status: "error", message: "An error occurred while checking email." }; // Pesan error umum
        }

        if (!waitlistData) { // Jika data kosong
            return { status: "error", message: "Email not registered or not found" }; // Email tidak terdaftar
        }

        if (waitlistData.status === 'pending_confirmation') { // Jika user belum terverifikasi saat daftar
            return { status: "error", message: "Email has been registered but not verified" }; // Minta verifikasi dulu
        }

        const supabase = await createClient(); // Inisialisasi client standar
        const origin = (await headers()).get("origin"); // Ambil domain asal
        let baseUrl = origin || process.env.NEXT_PUBLIC_SITE_URL || ''; // Tentukan base URL aplikasi
        
        if (baseUrl && !baseUrl.startsWith('http')) { // Pastikan protokol valid
            baseUrl = `https://${baseUrl.replace(/^https?:\/\//, '')}`; // Tambahkan https
        }
        
        if (!baseUrl) { // Fallback jika kosong
            baseUrl = 'https://himalist.site'; // URL default
        }

        const resetPasswordUrl = `${baseUrl}/auth/reset-password`; // URL tujuan link ganti password
        const { error } = await supabase.auth.resetPasswordForEmail( // Instruksikan Supabase kirim email reset
            email.trim(), // Alamat tujuan
            { redirectTo: resetPasswordUrl } // Set URL pengalihan link email
        );

        if (error) { // Jika pengiriman gagal
            return { status: "error", message: error.message }; // Kembalikan pesan error
        }

        return { status: "success", message: "Password reset email sent. Please check ваour inbox." }; // Berhasil terkirim
    } catch (error) { // Blok tangkap error global
        const errorMessage = error instanceof Error ? error.message : "An unexpected error occurred"; // Format pesan
        console.error("Error in forgotPassword:", errorMessage); // Log error
        return { status: "error", message: errorMessage }; // Return error response
    }
}

// Fungsi Atur Ulang Password (setelah klik link email)
export async function resetPassword(formData: FormData): Promise<ActionResponse> {
    const password = formData.get("password") as string; // Mengambil password baru dari form

    if (!password || password.length < 6) { // Validasi keamanan password minimal 6 karakter
        return { status: "error", message: "Password must be at least 6 characters long" }; // Error jika terlalu pendek
    }

    try { // Blok percobaan update
        const supabase = await createClient(); // Inisialisasi client Supabase
        
        const { data: { user }, error: userError } = await supabase.auth.getUser(); // Ambil data user dari sesi temporer link email
        
        if (userError || !user) { // Jika link kadaluarsa atau sesi tidak valid
            return { status: "error", message: "Session expired. Please request a new reset link." }; // Error sesi habis
        }

        const { error } = await supabase.auth.updateUser({ // Ganti password user di Supabase Auth
            password: password // Gunakan password baru
        });

        if (error) { // Jika update gagal
            return { status: "error", message: error.message }; // Kembalikan pesan error
        }

        await supabase.auth.signOut(); // Logout otomatis setelah ganti password demi keamanan
        return { status: "success", message: "Password reset successfully. Please sign in again." }; // Berhasil
    } catch (error) { // Tangkap error global
        const errorMessage = error instanceof Error ? error.message : "An unexpected error occurred"; // Format pesan
        console.error("Error in resetPassword:", errorMessage); // Log error
        return { status: "error", message: errorMessage }; // Return error response
    }
}

// Fungsi Internal untuk mengambil Base URL Autentikasi
async function getBaseUrlForAuth(): Promise<string> {
    const origin = (await headers()).get("origin"); // Mengambil origin dari headers HTTP
    let baseUrl = origin || process.env.NEXT_PUBLIC_SITE_URL || ""; // Menentukan prioritas URL

    if (baseUrl && !baseUrl.startsWith("http")) { // Pastikan protokol tersedia
        baseUrl = `https://${baseUrl.replace(/^https?:\/\//, "")}`; // Paksa penggunaan https
    }

    if (!baseUrl) { // Fallback jika kosong
        console.warn("No base URL found, using default"); // Log peringatan
        baseUrl = "https://himalist.site"; // URL default
    }

    return baseUrl; // Mengembalikan string URL
}

// Fungsi Internal Cek Status Waitlist untuk Kirim Ulang Verifikasi
async function checkWaitlistForResend(email: string): Promise<ActionResponse<{ canResend: boolean }>> {
    const trimmedEmail = email.trim(); // Membersihkan spasi di email

    if (!trimmedEmail) { // Validasi email kosong
        return { status: "error", message: "Invalid email address." }; // Error format
    }

    try { // Blok percobaan
        const supabaseAdmin = await createAdminClient(); // Client admin untuk akses data waitlist
        const { data: waitlistData, error: waitlistError } = await supabaseAdmin
            .from("waitlist") // Cek tabel waitlist
            .select("status") // Ambil kolom status
            .eq("email", trimmedEmail) // Filter berdasarkan email
            .maybeSingle(); // Ambil satu baris

        if (waitlistError) { // Tangani error database
            if (waitlistError.code === "PGRST116" || waitlistError.message.includes("No rows")) { // Jika tak ditemukan
                return { status: "error", message: "Email not found. Please register first." }; // Belum pernah daftar
            }

            console.error("Error checking waitlist for resend:", waitlistError.message); // Log error teknis
            return { status: "error", message: "An error occurred while checking email status." }; // Error sistem
        }

        if (!waitlistData) { // Jika data null
            return { status: "error", message: "Email not registered. Please sign up first." }; // Error belum daftar
        }

        if (waitlistData.status === "confirmed") { // Jika status sudah terkonfirmasi
            return { status: "error", message: "This email is already verified. Please login instead" }; // Tak perlu kirim ulang
        }

        return { // Jika boleh kirim ulang
            status: "success",
            message: "Email is valid for resending verification.",
            data: { canResend: true },
        };
    } catch (error) { // Blok tangkap error
        const errorMessage = error instanceof Error ? error.message : "An unexpected error occurred"; // Format pesan
        console.error("Exception when checking waitlist for resend:", errorMessage); // Log error
        return { status: "error", message: "An error occurred while checking the email status." }; // Return error
    }
}

// Fungsi Action untuk mengecek kelayakan kirim ulang (Public Action)
export async function checkResendEligibility(formData: FormData): Promise<ActionResponse<{ canResend: boolean }>> {
    const email = formData.get("email") as string; // Ambil email dari form
    return checkWaitlistForResend(email); // Teruskan ke fungsi helper internal
}

// Fungsi untuk Mengirim Ulang Email Verifikasi
export async function resendVerificationEmail(formData: FormData): Promise<ActionResponse> {
    const email = formData.get("email") as string; // Ambil email dari form
    const eligibility = await checkWaitlistForResend(email); // Jalankan pengecekan kelayakan kirim ulang

    if (eligibility.status !== "success" || !eligibility.data?.canResend) { // Jika tidak layak dikirim ulang
        return { // Kembalikan status error dari pengecekan tadi
            status: eligibility.status,
            message: eligibility.message,
        };
    }

    try { // Blok percobaan kirim ulang
        const supabase = await createClient(); // Inisialisasi client Supabase
        const baseUrl = await getBaseUrlForAuth(); // Ambil base URL aplikasi
        const confirmationUrl = `${baseUrl}/auth/confirm`; // Susun URL konfirmasi

        const { error } = await supabase.auth.resend({ // Eksekusi perintah resend di Supabase
            type: "signup", // Tipe email: pendaftaran awal
            email: email.trim(), // Email tujuan
            options: { emailRedirectTo: confirmationUrl }, // Redirect link konfirmasi
        });

        if (error) { // Jika pengiriman gagal di sisi Supabase
            return { status: "error", message: error.message }; // Kembalikan pesan error
        }

        return { // Berhasil terkirim ulang
            status: "success",
            message: "A new verification link has been sent. Please check ваour inbox.",
        };
    } catch (error) { // Blok tangkap error
        const errorMessage = error instanceof Error ? error.message : "An unexpected error occurred"; // Format pesan
        console.error("Error in resendVerificationEmail:", errorMessage); // Log error
        return { status: "error", message: errorMessage }; // Return error response
    }
}

// Fungsi untuk Memperbarui Username Pengguna (dalam dashboard)
export async function handleUpdateUsername(formData: FormData): Promise<ActionResponse> {
    const authResult = await requireAuth(); // Memastikan user yang memanggil fungsi sudah login

    if (!authResult.success || !authResult.user) { // Jika tidak terautentikasi
        return { status: "error", message: authResult.error }; // Blokir dan kembalikan pesan akses ditolak
    }

    const newUsername = formData.get('username') as string; // Mengambil username baru dari form

    if (!newUsername || newUsername.trim().length < 3) { // Validasi panjang username minimal 3 karakter
        return { status: "error", message: "Username must be at least 3 characters long" }; // Error jika terlalu pendek
    }

    const trimmedUsername = newUsername.trim(); // Menghilangkan spasi berlebih

    try { // Blok percobaan pembaruan data
        const { error: updateError } = await authResult.supabase // Mengupdate database publik (tabel 'user')
            .from('user') // Tabel profil publik
            .update({ username: trimmedUsername }) // Perbarui kolom username
            .eq('id', authResult.user.id); // Filter berdasarkan ID user yang sedang login

        if (updateError) { // Jika terjadi error saat update database
            if (updateError.code === '23505') { // Menangani error 'Unique Constraint' (username sudah diambil orang lain)
                return { status: "error", message: "Username already taken" }; // Pesan error duplikat
            }
            console.error("Supabase update error:", updateError); // Log error teknis
            return { status: "error", message: "Failed to update username in database" }; // Pesan error gagal simpan
        }

        const supabaseAdmin = await createAdminClient(); // Gunakan client admin untuk sinkronisasi metadata Auth
        const { error: metaError } = await supabaseAdmin.auth.admin.updateUserById( // Perbarui data user di sistem autentikasi
            authResult.user.id, // Target user ID
            { user_metadata: { username: trimmedUsername } } // Perbarui username di dalam metadata sesi
        );

        if (metaError) { // Jika update database sukses tapi update metadata auth gagal
            console.error("Supabase update metadata error:", metaError); // Log kegagalan sinkronisasi
            return { status: "warning", message: "Username updated, but failed to sync metadata" }; // Beri status peringatan
        }

        revalidatePath("/profile"); // Membersihkan cache halaman profil agar perubahan username langsung muncul di layar
        return { status: "success", message: "Username updated successfully" }; // Selesai dengan sukses
    } catch (error) { // Blok tangkap error global
        const errorMessage = error instanceof Error ? error.message : "An unexpected error occurred"; // Format pesan
        console.error("Error in handleUpdateUsername:", errorMessage); // Log error
        return { status: "error", message: errorMessage }; // Return error response
    }
}