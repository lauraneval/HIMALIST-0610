"use client";

// ... imports ...
import { useEffect, useState, useMemo, useTransition } from "react";
import { createClient } from "@/utils/supabase/client";
import { User } from "@supabase/supabase-js";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { toast, Toaster } from "sonner";
import { PreferenceWithGenre, Genre } from "@/lib/types";
import AddPreferenceDialog from "@/components/AddPreferenceDialog";
import { X } from "lucide-react";
import { handleRemovePreferences } from "@/actions/preference";

export default function PreferencesPage() {
    // ... (state dan logic sama persis, saya sembunyikan biar ringkas) ...
    const [user, setUser] = useState<User | null>(null);
    const [likedPreferences, setLikedPreferences] = useState<PreferenceWithGenre[]>([]);
    const [dislikedPreferences, setDislikedPreferences] = useState<PreferenceWithGenre[]>([]);
    const [allGenres, setAllGenres] = useState<Genre[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [addLikedOpen, setAddLikedOpen] = useState(false);
    const [addDislikedOpen, setAddDislikedOpen] = useState(false);
    const [isRemoving, startRemoveTransition] = useTransition();
    const [removingId, setRemovingId] = useState<number | null>(null);

    useEffect(() => {
        // ... logic fetch ...
         const supabase = createClient();
        const fetchInitialData = async () => {
            setIsLoading(true);
            const { data: { user: currentUser } } = await supabase.auth.getUser();
            setUser(currentUser);

            const { data: genresData } = await supabase.from('genre').select('*').order('name');
            setAllGenres(genresData || []);

            if (currentUser) {
                const { data: preferenceData } = await supabase
                    .from('preference').select(`*, genre (*)`).eq('user_id', currentUser.id).order('created_at', { ascending: false });
                 const validData = preferenceData?.filter((p): p is PreferenceWithGenre => p.genre !== null) || [];
                 setLikedPreferences(validData.filter(p => p.type === 'like'));
                 setDislikedPreferences(validData.filter(p => p.type === 'dislike'));
            }
            setIsLoading(false);
        };
        fetchInitialData();
    }, []);

    const handleRemove = (preference: PreferenceWithGenre) => { /* ... */ 
         setRemovingId(preference.id);
        startRemoveTransition(async () => {
            const result = await handleRemovePreferences(preference.id);
            if (result.status === 'error') toast.error(result.message);
            else {
                toast.success(result.message);
                if (preference.type === 'like') setLikedPreferences(prev => prev.filter(p => p.id !== preference.id));
                else setDislikedPreferences(prev => prev.filter(p => p.id !== preference.id));
            }
            setRemovingId(null);
        });
    };
    
    const existingPreferenceGenreIds = useMemo(() => { /* ... */ return new Set([...likedPreferences.map(p => p.genre_id), ...dislikedPreferences.map(p => p.genre_id)]); }, [likedPreferences, dislikedPreferences]);
    const refreshPreferences = async () => { /* ... */ 
        // ... refresh logic
         const supabase = createClient();
        const { data: { user: currentUser } } = await supabase.auth.getUser();
        if (currentUser) {
            const { data } = await supabase.from('preference').select(`*, genre (*)`).eq('user_id', currentUser.id);
             const validData = data?.filter((p): p is PreferenceWithGenre => p.genre !== null) || [];
             setLikedPreferences(validData.filter(p => p.type === 'like'));
             setDislikedPreferences(validData.filter(p => p.type === 'dislike'));
        }
    }


    return (
        // CONTAINER UTAMA: Konsisten
        <div className="w-full max-w-4xl mx-auto py-8 px-4 md:px-8 text-foreground">
            <Toaster richColors theme="dark" />
            
            <h1 className="text-2xl md:text-3xl font-bold mb-6 border-b border-muted pb-4 text-foreground text-center md:text-left">
                Genre Preference
            </h1>

            {isLoading ? (
                <p className="text-muted-foreground text-center py-8">Loading preferences...</p>
            ) : !user ? (
                <div className="text-center py-10 bg-[#2a2a2a] rounded-lg border border-muted">
                    <p className="text-muted-foreground mb-4">Please login to set your preferences.</p>
                    <Link href="/login">
                        <Button size="sm" className="bg-secondary hover:bg-secondary-hover text-foreground">Login Now</Button>
                    </Link>
                </div>
            ) : (
                <div className="space-y-10">
                    {/* --- LIKED Section --- */}
                    <section>
                        <div className="flex justify-between items-center mb-4 border-b border-muted pb-2">
                            <h2 className="text-xl md:text-2xl font-semibold text-foreground flex items-center gap-2">
                                <span className="w-3 h-3 rounded-full bg-green-500 inline-block"></span>
                                <span>Liked</span>
                            </h2>
                            <Button 
                                onClick={() => setAddLikedOpen(true)}
                                size="sm"
                                className="bg-secondary hover:bg-secondary-hover text-foreground h-8 px-3 font-medium"
                            >
                                + Add
                            </Button>
                        </div>
                        
                        <div className="flex flex-wrap gap-2 md:gap-3 min-h-[50px] content-start">
                            {likedPreferences.length === 0 ? (
                                <p className="text-sm text-muted-foreground w-full italic">No liked genres yet</p>
                            ) : (
                                likedPreferences.map((pref) => (
                                    <div key={pref.id} className="relative group bg-green-900/30 text-green-100 text-xs md:text-sm px-3 py-1.5 rounded-full flex items-center gap-2 border border-green-700/50 hover:border-green-500 transition-colors">
                                        {pref.genre?.name}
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
                            <Button 
                                onClick={() => setAddDislikedOpen(true)}
                                size="sm"
                                className="bg-secondary hover:bg-secondary-hover text-foreground h-8 px-3 font-medium"
                            >
                                + Add
                            </Button>
                        </div>
                        <div className="flex flex-wrap gap-2 md:gap-3 min-h-[50px] content-start">
                            {dislikedPreferences.length === 0 ? (
                                <p className="text-sm text-muted-foreground w-full italic">No disliked genres yet</p>
                            ) : (
                                dislikedPreferences.map((pref) => (
                                     <div key={pref.id} className="relative group bg-red-900/30 text-red-100 text-xs md:text-sm px-3 py-1.5 rounded-full flex items-center gap-2 border border-red-700/50 hover:border-red-500 transition-colors">
                                        {pref.genre?.name}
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

            <AddPreferenceDialog
                type="like"
                allGenres={allGenres}
                excludeGenreIds={existingPreferenceGenreIds}
                open={addLikedOpen}
                onOpenChange={setAddLikedOpen}
                onSuccess={refreshPreferences}
            />

            <AddPreferenceDialog
                type="dislike"
                allGenres={allGenres}
                excludeGenreIds={existingPreferenceGenreIds}
                open={addDislikedOpen}
                onOpenChange={setAddDislikedOpen}
                onSuccess={refreshPreferences}
            />
        </div>
    );
}