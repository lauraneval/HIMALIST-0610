// Menandakan komponen ini dijalankan di sisi klien
"use client";

// Mengimpor hooks React
import { useEffect, useState, useMemo, useTransition } from "react";
// Mengimpor supabase client
import { createClient } from "@/utils/supabase/client";
// Mengimpor tipe User
import { User } from "@supabase/supabase-js";
// Mengimpor Link
import Link from "next/link";
// Mengimpor komponen Button
import { Button } from "@/components/ui/button";
// Mengimpor toast
import { toast, Toaster } from "sonner";
// Mengimpor tipe data
import { PreferenceWithGenre, Genre } from "@/lib/types";
// Mengimpor dialog add preference
import AddPreferenceDialog from "@/components/AddPreferenceDialog";
// Mengimpor ikon X
import { X } from "lucide-react";
// Mengimpor server action remove preference
import { handleRemovePreferences } from "@/actions/preference";

// Halaman Preferensi User
export default function PreferencesPage() {
    // State untuk user
    const [user, setUser] = useState<User | null>(null);
    // State untuk preferensi 'like'
    const [likedPreferences, setLikedPreferences] = useState<PreferenceWithGenre[]>([]);
    // State untuk preferensi 'dislike'
    const [dislikedPreferences, setDislikedPreferences] = useState<PreferenceWithGenre[]>([]);
    // State untuk semua genre yang tersedia (untuk dialog)
    const [allGenres, setAllGenres] = useState<Genre[]>([]);
    // State loading data
    const [isLoading, setIsLoading] = useState(true);
    // State dialog 'like' terbuka
    const [addLikedOpen, setAddLikedOpen] = useState(false);
    // State dialog 'dislike' terbuka
    const [addDislikedOpen, setAddDislikedOpen] = useState(false);
    // Transition hook untuk proses penghapusan
    const [isRemoving, startRemoveTransition] = useTransition();
    // State ID item yang sedang dihapus
    const [removingId, setRemovingId] = useState<number | null>(null);

    // Effect untuk mengambil data awal
    useEffect(() => {
        const supabase = createClient();
        const fetchInitialData = async () => {
            setIsLoading(true);
            // Ambil user
            const { data: { user: currentUser } } = await supabase.auth.getUser();
            setUser(currentUser);

            // Ambil semua genre
            const { data: genresData } = await supabase.from('genre').select('*').order('name');
            setAllGenres(genresData || []);

            // Jika user login, ambil preferensi
            if (currentUser) {
                const { data: preferenceData } = await supabase
                    .from('preference')
                    .select(`*, genre (*)`)
                    .eq('user_id', currentUser.id)
                    .order('created_at', { ascending: false });
                
                // Filter data yang valid (genre tidak null)
                const validData = preferenceData?.filter((p): p is PreferenceWithGenre => p.genre !== null) || [];
                // Pisahkan like dan dislike
                setLikedPreferences(validData.filter(p => p.type === 'like'));
                setDislikedPreferences(validData.filter(p => p.type === 'dislike'));
            }
            setIsLoading(false);
        };
        fetchInitialData();
    }, []);

    // Handler menghapus preferensi
    const handleRemove = (preference: PreferenceWithGenre) => {
        // Set ID yang sedang dihapus
        setRemovingId(preference.id);
        startRemoveTransition(async () => {
            // Panggil server action remove
            const result = await handleRemovePreferences(preference.id);
            if (result.status === 'error') {
                toast.error(result.message);
            } else {
                toast.success(result.message);
                // Update state lokal
                if (preference.type === 'like') {
                    setLikedPreferences(prev => prev.filter(p => p.id !== preference.id));
                } else {
                    setDislikedPreferences(prev => prev.filter(p => p.id !== preference.id));
                }
            }
            // Reset removing ID
            setRemovingId(null);
        });
    };
    
    // Memoize genre IDs yang sudah ada di preferensi untuk exclude di dialog
    const existingPreferenceGenreIds = useMemo(() => {
        return new Set([
            ...likedPreferences.map(p => p.genre_id),
            ...dislikedPreferences.map(p => p.genre_id)
        ]);
    }, [likedPreferences, dislikedPreferences]);

    // Fungsi refresh preferensi setelah menambah data baru
    const refreshPreferences = async () => {
        const supabase = createClient();
        const { data: { user: currentUser } } = await supabase.auth.getUser();
        if (currentUser) {
            const { data } = await supabase
                .from('preference')
                .select(`*, genre (*)`)
                .eq('user_id', currentUser.id)
                .order('created_at', { ascending: false }); // Penting: order agar yang baru muncul di atas
            
            const validData = data?.filter((p): p is PreferenceWithGenre => p.genre !== null) || [];
            setLikedPreferences(validData.filter(p => p.type === 'like'));
            setDislikedPreferences(validData.filter(p => p.type === 'dislike'));
        }
    }

    // Render halaman
    return (
        // CONTAINER UTAMA: Konsisten
        <div className="w-full max-w-4xl mx-auto py-8 px-4 md:px-8 text-foreground">
            <Toaster richColors theme="dark" />
            
            <h1 className="text-2xl md:text-3xl font-bold mb-6 border-b border-muted pb-4 text-center md:text-left">
                Genre Preference
            </h1>

            {/* State Loading */}
            {isLoading ? (
                <p className="text-center text-muted-foreground py-8">Loading preferences...</p>
            ) : !user ? (
                // State Belum Login
                <div className="text-center py-12">
                    <p className="mb-4">Please log in to manage your preferences.</p>
                    <Link href="/login"><Button>Login</Button></Link>
                </div>
            ) : (
                // Konten Preferensi
                <div className="space-y-8">
                    
                    {/* --- LIKED Section --- */}
                    <section>
                        <div className="flex justify-between items-center mb-4 border-b border-muted pb-2">
                            <h2 className="text-xl md:text-2xl font-semibold text-foreground flex items-center gap-2">
                                <span className="w-3 h-3 rounded-full bg-green-500 inline-block"></span>
                                <span>Liked</span>
                            </h2>
                            {/* Tombol Add Liked */}
                            <Button 
                                onClick={() => setAddLikedOpen(true)}
                                size="sm"
                                className="bg-secondary hover:bg-secondary-hover text-foreground h-8 px-3 font-medium"
                            >
                                + Add
                            </Button>
                        </div>
                        {/* List Liked Preferences */}
                        <div className="flex flex-wrap gap-2 md:gap-3 min-h-[50px] content-start">
                            {likedPreferences.length === 0 ? (
                                <p className="text-sm text-muted-foreground w-full italic">No liked genres yet</p>
                            ) : (
                                likedPreferences.map((pref) => (
                                    <div key={pref.id} className="relative group bg-green-900/30 text-green-100 text-xs md:text-sm px-3 py-1.5 rounded-full flex items-center gap-2 border border-green-700/50 hover:border-green-500 transition-colors">
                                        {pref.genre?.name}
                                        {/* Tombol Hapus */}
                                        <button 
                                            onClick={() => handleRemove(pref)}
                                            disabled={isRemoving && removingId === pref.id}
                                            className="opacity-100 md:opacity-0 md:group-hover:opacity-100 transition-opacity focus:opacity-100 p-0.5 hover:bg-green-800 rounded-full"
                                            aria-label={`Remove ${pref.genre?.name}`}
                                        >
                                            {isRemoving && removingId === pref.id ? 
                                                <div className="animate-spin rounded-full h-3 w-3 border-b-2 border-white"></div> : 
                                                <X className="h-3.5 w-3.5 text-green-300 hover:text-white"/> 
                                            }
                                        </button>
                                    </div>
                                ))
                            )}
                        </div>
                    </section>

                    {/* --- DISLIKED Section --- */}
                    <section>
                         <div className="flex justify-between items-center mb-4 border-b border-muted pb-2">
                            <h2 className="text-xl md:text-2xl font-semibold text-foreground flex items-center gap-2">
                                <span className="w-3 h-3 rounded-full bg-red-500 inline-block"></span>
                                <span>Disliked</span>
                            </h2>
                            {/* Tombol Add Disliked */}
                            <Button 
                                onClick={() => setAddDislikedOpen(true)}
                                size="sm"
                                className="bg-secondary hover:bg-secondary-hover text-foreground h-8 px-3 font-medium"
                            >
                                + Add
                            </Button>
                        </div>
                        {/* List Disliked Preferences */}
                        <div className="flex flex-wrap gap-2 md:gap-3 min-h-[50px] content-start">
                            {dislikedPreferences.length === 0 ? (
                                <p className="text-sm text-muted-foreground w-full italic">No disliked genres yet</p>
                            ) : (
                                dislikedPreferences.map((pref) => (
                                     <div key={pref.id} className="relative group bg-red-900/30 text-red-100 text-xs md:text-sm px-3 py-1.5 rounded-full flex items-center gap-2 border border-red-700/50 hover:border-red-500 transition-colors">
                                        {pref.genre?.name}
                                        {/* Tombol Hapus */}
                                        <button 
                                            onClick={() => handleRemove(pref)}
                                            disabled={isRemoving && removingId === pref.id}
                                            className="opacity-100 md:opacity-0 md:group-hover:opacity-100 transition-opacity focus:opacity-100 p-0.5 hover:bg-red-800 rounded-full"
                                            aria-label={`Remove ${pref.genre?.name}`}
                                        >
                                             {isRemoving && removingId === pref.id ? 
                                                <div className="animate-spin rounded-full h-3 w-3 border-b-2 border-white"></div> : 
                                                <X className="h-3.5 w-3.5 text-red-300 hover:text-white"/> 
                                            }
                                        </button>
                                    </div>
                                ))
                            )}
                        </div>
                    </section>
                </div>
            )}

            {/* Dialog Tambah Like */}
            <AddPreferenceDialog
                type="like"
                allGenres={allGenres}
                excludeGenreIds={existingPreferenceGenreIds}
                open={addLikedOpen}
                onOpenChange={setAddLikedOpen}
                onSuccess={refreshPreferences}
            />

            {/* Dialog Tambah Dislike */}
            <AddPreferenceDialog
                type="dislike"
                allGenres={allGenres}
                excludeGenreIds={existingPreferenceGenreIds}
                open={addDislikedOpen}
                onOpenChange={setAddDislikedOpen}
                onSuccess={refreshPreferences}
            />
        </div>
    // Menutup return
    );
// Menutup fungsi PreferencesPage
}