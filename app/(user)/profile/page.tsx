// Menandakan komponen ini dijalankan di sisi klien
"use client";

// Mengimpor server action untuk update username
import { handleUpdateUsername } from "@/actions/auth";
// Mengimpor komponen Button
import { Button } from "@/components/ui/button";
// Mengimpor komponen Input
import { Input } from "@/components/ui/input";
// Mengimpor komponen Label
import { Label } from "@/components/ui/label";
// Mengimpor supabase client
import { createClient } from "@/utils/supabase/client";
// Mengimpor tipe User
import { User } from "@supabase/supabase-js";
// Mengimpor Link
import Link from "next/link";
// Mengimpor hooks React
import { FormEvent, useEffect, useState, useTransition } from "react";
// Mengimpor toast dan Toaster
import { toast, Toaster } from "sonner";

// Tipe data profil user
type UserProfile = {
    id: string;
    email: string;
    username: string;
};

// Halaman Edit Profil
export default function ProfilePage() {
    // State untuk menyimpan object user
    const [user, setUser] = useState<User | null>(null);
    // State untuk data profil (username)
    const [profile, setProfile] = useState<UserProfile | null>(null);
    // State untuk input username
    const [username, setUsername] = useState('');
    // State loading initial data
    const [isLoading, setIsLoading] = useState(true);
    // Hook transition untuk proses update
    const [isPending, startTransition] = useTransition();

    // Effect untuk mengambil data user saat mount
    useEffect(() => {
        // Buat client supabase
        const supabase = createClient();
        // Fungsi fetch data
        const fetchUserData = async () => {
            // Set loading true
            setIsLoading(true);
            // Ambil user dari auth
            const { data: { user: currentUser }, error: authError } = await supabase.auth.getUser();
            
            // Jika error atau user tidak ada
            if (authError || !currentUser) {
                setUser(null); setProfile(null); setIsLoading(false); return;
            }
            // Set user state
            setUser(currentUser);
            
            // Ambil data profil dari tabel 'user'
            const { data: profileData, error: profileError } = await supabase
                .from('user').select('*').eq('id', currentUser.id).single();
            
            // Handle error profil
            if (profileError) {
                toast.error("Failed to load profile data."); setProfile(null); setUsername('');
            // Jika data profil ditemukan
            } else if (profileData) {
                setProfile(profileData as UserProfile);
                setUsername(profileData.username || '');
            }
            // Matikan loading
            setIsLoading(false);
        };
        // Jalankan fetch
        fetchUserData();
    }, []);

    // Handler submit form update profile
    const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
        // Prevent default reload
        e.preventDefault();
        // Cek jika username tidak berubah
        if (username === profile?.username) {
            toast.info("Username hasn't changed"); return;
        }
        // Mulai transisi update
        startTransition(async () => {
            // Buat FormData
            const formData = new FormData();
            formData.append('username', username);
            // Panggil server action
            const result = await handleUpdateUsername(formData);
            
            // Cek hasil
            if (result.status === "error" || result.status === "warning") {
                toast.error(result.message);
            } else {
                toast.success(result.message);
                // Update state profile lokal
                if (profile) { setProfile({ ...profile, username: username }); }
            }
        });
    };

    // Tampilan Loading
    if (isLoading) {
        return <div className="w-full max-w-4xl mx-auto py-12 text-center text-foreground">Loading profile...</div>;
    }

    // Tampilan jika user belum login
    if (!user || !profile) {
        return (
            <div className="w-full max-w-4xl mx-auto py-12 px-4 text-center text-foreground">
                <p className="mb-4">You need to be logged in to view this page</p>
                <Link href="/login"><Button>Login</Button></Link>
            </div>
        );
    }

    // Render Halaman
    return (
        // CONTAINER UTAMA: Konsisten dengan halaman lain
        <div className="w-full max-w-4xl mx-auto py-8 px-4 md:px-8 text-foreground">
            {/* Toaster untuk notifikasi */}
            <Toaster richColors theme="dark"/>
            
            {/* Judul Halaman */}
            <h1 className="text-2xl md:text-3xl font-bold mb-6 border-b border-muted pb-4 text-center md:text-left">
                Edit Profile
            </h1>

            {/* Form Edit */}
            <form onSubmit={handleSubmit} className="space-y-6 bg-[#2a2a2a] p-4 sm:p-8 rounded-lg border border-muted shadow-sm">
                {/* Field Email (Read-only) */}
                <div className="space-y-2">
                    <Label htmlFor="email">Email</Label>
                    <Input
                        id="email"
                        type="email"
                        value={profile.email}
                        readOnly
                        disabled
                        className="bg-muted border-muted cursor-not-allowed text-muted-foreground"
                    />
                    <p className="text-xs text-muted-foreground">Email cannot be changed</p>
                </div>

                {/* Field Username */}
                <div className="space-y-2">
                    <Label htmlFor="username">Username</Label>
                    <Input
                        id="username"
                        name="username"
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        placeholder="Enter your username"
                        required
                        minLength={3}
                        disabled={isPending}
                        className="bg-black border border-muted text-foreground placeholder:text-muted-foreground focus:ring-1 focus:ring-secondary focus:border-secondary"
                    />
                </div>

                {/* Tombol Simpan */}
                <div className="flex justify-end pt-2">
                    <Button
                        type="submit"
                        disabled={isPending || username === profile.username}
                        className="w-full sm:w-auto bg-secondary hover:bg-secondary-hover text-foreground font-medium"
                    >
                        {isPending ? "Saving..." : "Save Changes"}
                    </Button>
                </div>
            </form>
        </div>
    );
}