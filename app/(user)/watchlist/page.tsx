// Menandakan komponen ini berjalan di client-side
"use client";

// Mengimpor hooks dari React
import { useEffect, useState, useMemo, useTransition } from "react";
// Mengimpor client supabase
import { createClient } from "@/utils/supabase/client";
// Mengimpor tipe User dari supabase
import { User } from "@supabase/supabase-js";
// Mengimpor komponen Link
import Link from "next/link";
// Mengimpor komponen Image
import Image from "next/image";
// Mengimpor komponen Input
import { Input } from "@/components/ui/input";
// Mengimpor toast
import { toast, Toaster } from "sonner";
// Mengimpor tipe data custom
import { WatchlistItemWithDetails } from "@/lib/types";
// Mengimpor komponen Button
import { Button } from "@/components/ui/button";
// Mengimpor ikon
import { Trash2, X } from "lucide-react";
// Mengimpor useRouter
import { useRouter } from "next/navigation";
// Mengimpor clsx untuk conditional rendering class
import clsx from "clsx"; // Koreksi: clsx biasanya default export atau named, sesuaikan dengan library
// Mengimpor server action remove history
import { handleRemoveFromHistory } from "@/actions/history";

// Halaman Watchlist
export default function WatchlistPage() {
    // State untuk user yang login
    const [user, setUser] = useState<User | null>(null);
    // State untuk daftar watchlist
    const [watchlist, setWatchlist] = useState<WatchlistItemWithDetails[]>([]);
    // State loading
    const [isLoading, setIsLoading] = useState(true);
    // State untuk query pencarian
    const [searchQuery, setSearchQuery] = useState("");
    // State transition untuk delete
    const [isPending, startTransition] = useTransition();
    // State ID item yang sedang dihapus
    const [pendingDeleteId, setPendingDeleteId] = useState<number | null>(null);
    // State mode hapus aktif/tidak
    const [isRemoveMode, setIsRemoveMode] = useState(false)
    // Hook router
    const router = useRouter();

    // Effect untuk load data awal
    useEffect(() => {
        // Buat client supabase
        const supabase = createClient();

        // Fungsi fetch data
        const fetchInitialData = async () => {
            setIsLoading(true);
            // Ambil user auth
            const { data: { user: currentUser } } = await supabase.auth.getUser();
            setUser(currentUser);

            // Jika user ada, ambil watchlist
            if (currentUser) {
                const { data: historyData, error: historyError } = await supabase
                    .from('history')
                    .select(`
                        *,
                        anime(
                            *,
                            studio ( name ),
                            genre ( id, name )
                        )
                    `)
                    .eq('user_id', currentUser.id)
                    .order('created_at', { ascending: false });

                // Handle error fetch
                if (historyError) {
                    console.error("Error fetching watchlist:", historyError);
                    toast.error("Failed to load watchlist");
                    setWatchlist([]);
                } else {
                    // Filter data yang valid (animenya tidak null)
                    const validData = historyData?.filter(
                        (item): item is WatchlistItemWithDetails => item.anime !== null
                    ) || [];
                    setWatchlist(validData);
                }
            } else {
                setWatchlist([]);
            }
            setIsLoading(false);
        };

        // Jalankan fetch
        fetchInitialData();

        // Listener auth state change (opsional)
        const { data: authListener } = supabase.auth.onAuthStateChange((_event, session) => {
             // Optional: Handle auth changes
        });
        // Cleanup subscription
        return () => { authListener?.subscription.unsubscribe(); };

    }, []);

    // Filter watchlist berdasarkan search query
    const filteredWatchlist = useMemo(() => {
        if (!searchQuery) return watchlist;
        return watchlist.filter(item =>
            item.anime?.name.toLowerCase().includes(searchQuery.toLowerCase())
        );
    }, [watchlist, searchQuery]);

    // Handler menghapus item dari history/watchlist
    const handleRemove = (historyId: number) => {
        setPendingDeleteId(historyId);
        startTransition(async () => {
            // Panggil server action
            const result = await handleRemoveFromHistory(historyId);
            if (result.status === "error") {
                toast.error(result.message)
            } else {
                toast.success(result.message)
                // Update state lokal
                setWatchlist(prev => prev.filter(item => item.id !== historyId))
            }
            setPendingDeleteId(null)
        })
    }

    // Handler klik card (navigasi atau hapus tergantung mode)
    const handleCardClick = (item: WatchlistItemWithDetails) => {
        if (!item.anime) return;

        if (isRemoveMode) {
            handleRemove(item.id);
        } else {
            router.push(`/anime/${item.anime.slug || item.anime.id}`)
        }
    }

    // Render halaman
    return (
        // CONTAINER UTAMA: Disamakan dengan Profile & Preference (max-w-4xl, padding, text color)
        <div className="w-full max-w-4xl mx-auto py-8 px-4 md:px-8 text-foreground">
            {/* Toaster Notifikasi */}
            <Toaster richColors theme="dark" />
            
            {/* HEADER: Disamakan style border dan alignment */}
            <h1 className="text-2xl md:text-3xl font-bold mb-6 border-b border-muted pb-4 text-foreground text-center md:text-left">
                My Watched List
            </h1>
            
            {/* CONTROLS (Search & Remove Button) */}
            <div className="mb-6 flex flex-col sm:flex-row gap-4 items-center justify-between sm:justify-start">
                {/* Input Pencarian */}
                <Input
                    type="search"
                    placeholder="Search your watchlist..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full sm:max-w-sm bg-background border border-muted rounded-md h-10 px-4 text-foreground placeholder-muted-foreground focus:ring-1 focus:ring-secondary focus:border-secondary"
                />
                
                {/* Tombol Toggle Mode Hapus */}
                {user && watchlist.length > 0 && (
                    <Button
                        variant={isRemoveMode ? "destructive" : "secondary"}
                        className="w-full sm:w-auto hover:bg-secondary-hover text-foreground"
                        onClick={() => setIsRemoveMode(!isRemoveMode)}
                    >
                        {isRemoveMode ? (
                            <>
                                <X className="mr-2 h-4 w-4"/> Cancel Remove
                            </>
                        ) : (
                            <>
                                <Trash2 className="mr-2 h-4 w-4"/> Remove Items
                            </>
                        )}
                    </Button>
                )}
            </div>

            {/* INFO MODE HAPUS */}
            {isRemoveMode && (
                <p className="mb-4 text-secondary text-sm text-center md:text-left">
                    Remove mode active: Click an item to remove it
                </p>
            )}

            {/* CONTENT */}
            {isLoading ? (
                // State Loading
                <p className="text-muted-foreground text-center py-8">Loading watchlist...</p>
            ) : !user ? (
                // State Belum Login
                <div className="text-center py-10 bg-muted/10 rounded-lg border border-muted">
                    <p className="text-muted-foreground mb-4">Please login to view your watchlist.</p>
                    <Link href="/login">
                        <Button size="sm" className="bg-secondary hover:bg-secondary-hover text-foreground">Login Now</Button>
                    </Link>
                </div>
            ) : filteredWatchlist.length === 0 ? (
                // State Kosong
                <div className="text-center py-10">
                     <p className="text-muted-foreground">
                        {searchQuery ? 'No matching anime found in your watchlist' : 'Your watchlist is empty.'}
                    </p>
                     {!searchQuery && (
                        <Link href="/gallery" className="mt-4 inline-block">
                             <Button variant="link" className="text-secondary">Browse Anime</Button>
                        </Link>
                     )}
                </div>
            ) : (
                // Grid Watchlist Items
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                    {filteredWatchlist.map((item) => (
                        item.anime && (
                            // Card Item (Clickable)
                            <button
                                key={item.id}
                                onClick={() => handleCardClick(item)}
                                className={clsx(
                                    "group rounded-md overflow-hidden relative block aspect-[2/3] border transition-all duration-200 shadow-md cursor-pointer bg-[#2a2a2a]",
                                    isRemoveMode
                                        ? "border-destructive/50 hover:border-destructive ring-2 ring-transparent hover:ring-destructive/50"
                                        : "border-muted hover:border-secondary hover:-translate-y-1"
                                )}
                            >
                                {/* Gambar Anime */}
                                <Image
                                        src={item.anime.image || '/placeholder.png'}
                                        alt={item.anime.name}
                                        fill
                                        sizes="(max-width: 640px) 50vw, (max-width: 768px) 33vw, (max-width: 1024px) 25vw, 20vw"
                                        className="object-cover transition-transform duration-300 group-hover:scale-105 pointer-events-none"
                                />
                                {/* Overlay Judul */}
                                <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/90 via-black/60 to-transparent p-3 pointer-events-none">
                                        <h4 className={clsx(
                                            "text-foreground text-xs sm:text-sm font-medium truncate",
                                            !isRemoveMode && "group-hover:text-secondary"
                                        )}>
                                            {item.anime.name}
                                        </h4>
                                </div>

                                {/* Overlay Icon Hapus (Saat mode hapus) */}
                                <div className={clsx(
                                        "absolute inset-0 bg-black/60 flex items-center justify-center transition-opacity duration-300 rounded-md pointer-events-none",
                                        isRemoveMode ? "opacity-0 group-hover:opacity-100" : "opacity-0"
                                )}
                                >
                                        {isPending && pendingDeleteId === item.id ? (
                                            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-white"></div>
                                        ) : (
                                            <Trash2 className="h-10 w-10 text-destructive" />
                                        )}
                                </div>
                            </button>
                        )
                    ))}
                </div>
            )}
        </div>
    );
}