// Mengimpor fungsi createClient untuk supabase server-side
import { createClient } from "@/utils/supabase/server";
// Mengimpor fungsi redirect dari next/navigation
import { redirect } from "next/navigation";
// Mengimpor komponen Button
import { Button } from "@/components/ui/button";
// Mengimpor komponen Card dan sub-komponennya
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
// Mengimpor komponen Input
import { Input } from "@/components/ui/input";
// Mengimpor komponen Label
import { Label } from "@/components/ui/label";
// Mengimpor ikon
import { LogOut, Mail, User as UserIcon } from "lucide-react";
// Mengimpor server action signOut
import { signOut } from "@/actions/auth";

// Halaman Pengaturan Akun
export default async function AccountSettingsPage() {
    // Membuat instance supabase client
    const supabase = await createClient();
    // Mengambil data user yang sedang login
    const { data: { user } } = await supabase.auth.getUser();

    // Jika user tidak ada (belum login), redirect ke login page
    if (!user) {
        redirect("/login");
    }

    // Mengambil data profil user tambahan dari tabel 'user'
    const { data: profile } = await supabase
        .from('user')
        .select('username')
        .eq('id', user.id)
        .single();

    // Render halaman
    return (
        // CONTAINER UTAMA: Konsisten
        <div className="w-full max-w-4xl mx-auto py-8 px-4 md:px-8 text-foreground">
            {/* Judul Halaman */}
            <h1 className="text-2xl md:text-3xl font-bold mb-6 border-b border-muted pb-4 text-foreground text-center md:text-left">
                Account Settings
            </h1>

            {/* Container section */}
            <div className="space-y-8">
                
                {/* --- SECTION 1: ACCOUNT INFO --- */}
                {/* Kartu Informasi Personal */}
                <Card className="bg-[#2a2a2a] border-muted shadow-sm">
                    {/* Header Kartu */}
                    <CardHeader className="p-4 sm:p-6 pb-2">
                        {/* Judul Kartu */}
                        <CardTitle className="text-lg sm:text-xl flex items-center gap-2">
                            <UserIcon className="w-5 h-5 text-secondary" />
                            Personal Information
                        </CardTitle>
                        {/* Deskripsi Kartu */}
                        <CardDescription className="text-muted-foreground">
                            Your basic account details. To change these, go to Edit Profile.
                        </CardDescription>
                    </CardHeader>
                    {/* Konten Kartu */}
                    <CardContent className="p-4 sm:p-6 space-y-4">
                        {/* Field Email (Read-only) */}
                        <div className="grid gap-2">
                            <Label htmlFor="email" className="text-muted-foreground">Email Address</Label>
                            <div className="relative">
                                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                <Input 
                                    id="email" 
                                    value={user.email} 
                                    disabled 
                                    className="pl-10 bg-[#1e1e1e] border-muted text-foreground disabled:opacity-100 cursor-not-allowed" 
                                />
                            </div>
                        </div>
                        {/* Field Username (Read-only) */}
                        <div className="grid gap-2">
                            <Label htmlFor="username" className="text-muted-foreground">Username</Label>
                            <div className="relative">
                                <UserIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                <Input 
                                    id="username" 
                                    value={profile?.username || "Not set"} 
                                    disabled 
                                    className="pl-10 bg-[#1e1e1e] border-muted text-foreground disabled:opacity-100 cursor-not-allowed" 
                                />
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* --- SECTION 2: SESSION MANAGEMENT --- */}
                {/* Kartu Manajemen Sesi (Logout) */}
                <Card className="bg-[#2a2a2a] border-muted shadow-sm">
                    {/* Header Kartu */}
                    <CardHeader className="p-4 sm:p-6 pb-2">
                        {/* Judul Kartu dengan warna destructive */}
                        <CardTitle className="text-lg sm:text-xl flex items-center gap-2 text-destructive">
                            <LogOut className="w-5 h-5" />
                            Sign Out
                        </CardTitle>
                        {/* Deskripsi */}
                        <CardDescription>
                            Sign out of your account on this device.
                        </CardDescription>
                    </CardHeader>
                    {/* Konten Kartu */}
                    <CardContent className="p-4 sm:p-6">
                        <p className="text-sm text-muted-foreground mb-4">
                            You will be redirected to the login page. You can always log back in at any time.
                        </p>
                        
                        {/* Form Logout */}
                        <form action={signOut}>
                            <Button 
                                type="submit" 
                                variant="destructive" 
                                className="w-full sm:w-auto font-bold hover:bg-destructive-foreground hover:text-foreground"
                            >
                                <LogOut className="mr-2 h-4 w-4" />
                                Log Out
                            </Button>
                        </form>
                    </CardContent>
                </Card>
            {/* Menutup container section */}
            </div>
        {/* Menutup div utama */}
        </div>
    // Menutup return
    );
// Menutup fungsi AccountSettingsPage
}