import { createClient } from "@/utils/supabase/server";
import { redirect } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { LogOut, Mail, User as UserIcon } from "lucide-react";
import { signOut } from "@/actions/auth";

export default async function AccountSettingsPage() {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
        redirect("/login");
    }

    const { data: profile } = await supabase
        .from('user')
        .select('username')
        .eq('id', user.id)
        .single();

    return (
        // CONTAINER UTAMA: Konsisten
        <div className="w-full max-w-4xl mx-auto py-8 px-4 md:px-8 text-foreground">
            <h1 className="text-2xl md:text-3xl font-bold mb-6 border-b border-muted pb-4 text-foreground text-center md:text-left">
                Account Settings
            </h1>

            <div className="space-y-8">
                
                {/* --- SECTION 1: ACCOUNT INFO --- */}
                <Card className="bg-[#2a2a2a] border-muted shadow-sm">
                    <CardHeader className="p-4 sm:p-6 pb-2">
                        <CardTitle className="text-lg sm:text-xl flex items-center gap-2">
                            <UserIcon className="w-5 h-5 text-secondary" />
                            Personal Information
                        </CardTitle>
                        <CardDescription className="text-muted-foreground">
                            Your basic account details. To change these, go to Edit Profile.
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="p-4 sm:p-6 space-y-4">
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
                <Card className="bg-[#2a2a2a] border-muted shadow-sm">
                    <CardHeader className="p-4 sm:p-6 pb-2">
                        <CardTitle className="text-lg sm:text-xl flex items-center gap-2 text-destructive">
                            <LogOut className="w-5 h-5" />
                            Sign Out
                        </CardTitle>
                        <CardDescription>
                            Sign out of your account on this device.
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="p-4 sm:p-6">
                        <p className="text-sm text-muted-foreground mb-4">
                            You will be redirected to the login page. You can always log back in at any time.
                        </p>
                        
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
            </div>
        </div>
    );
}