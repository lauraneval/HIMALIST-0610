// Menandakan komponen ini dijalankan di sisi klien
"use client";

// Mengimpor komponen Button
import { Button } from "@/components/ui/button";
// Mengimpor tipe data AnimeWithDetails
import { AnimeWithDetails } from "@/lib/types";
// Mengimpor client supabase
import { createClient } from "@/utils/supabase/client";
// Mengimpor Image dari Next.js
import Image from "next/image";
// Mengimpor useParams untuk mengambil parameter URL
import { useParams } from "next/navigation";
// Mengimpor hooks React
import { useEffect, useState, useTransition } from "react";
// Mengimpor toast
import { toast } from "sonner";
// Mengimpor komponen Toaster
import { Toaster } from "@/components/ui/sonner";
// Mengimpor clsx untuk conditional classes
import clsx from "clsx";
// Mengimpor server action untuk history
import { handleAddToHistory } from "@/actions/history";
// Mengimpor hook useAuth
import { useAuth } from "@/app/hooks/useAuth";

// Halaman Detail Anime
export default function DetailAnime() {
    // Mengambil slug dari parameter URL
    const { slug } = useParams();
    // Mengambil data user dari hook useAuth
    const { user } = useAuth();
    // State untuk menyimpan detail anime
    const [animeList, setAnimeList] = useState<AnimeWithDetails | null>(null);
    // State apakah anime sudah ada di history
    const [isInHistory, setIsInHistory] = useState(false);
    // State loading pengecekan history
    const [isCheckingHistory, setIsCheckingHistory] = useState(true);
    // State loading data anime
    const [isLoadingAnime, setIsLoadingAnime] = useState(true);
    // Hook transition untuk loading state server action
    const [isPending, startTransition] = useTransition();

    // Effect untuk mengambil data anime berdasarkan slug
    useEffect(() => {
        // Buat client supabase
        const supabase = createClient();
        // Fungsi fetch anime
        const fetchAnime = async () => {
            // Jika tidak ada slug
            if (!slug) {
                setAnimeList(null);
                setIsLoadingAnime(false);
                return;
            }

            // Decode slug (misal spasi jadi %20)
            const decodedSlug = decodeURIComponent(slug as string); // <-- FIX UTAMA

            // Set loading true
            setIsLoadingAnime(true);
            setAnimeList(null);

            try {
                // Query ke tabel anime
                const { data: animeData, error: animeError } = await supabase
                    .from('anime')
                    // Select dengan relasi
                    .select('*, studio(*), genre(*)')
                    // Filter berdasarkan slug
                    .eq('slug', decodedSlug)  // <-- gunakan decoded
                    // Ambil satu data (mungkin null)
                    .maybeSingle();

                // Jika error query
                if (animeError) {
                    console.error('Error fetching anime:', {
                        message: animeError.message,
                        code: animeError.code,
                        details: animeError.details,
                        hint: animeError.hint,
                        slug: decodedSlug
                    });
                    toast.error("Failed to load anime details.");
                    setAnimeList(null);
                // Jika data tidak ditemukan
                } else if (!animeData) {
                    console.warn('Anime not found for slug:', decodedSlug);
                    toast.error("Anime not found.");
                    setAnimeList(null);
                // Jika data ditemukan
                } else {
                    // Casting tipe data
                    const rawData = animeData as unknown as AnimeWithDetails;
                    // Transform data jika perlu (memastikan array/object)
                    const transformedData: AnimeWithDetails = {
                        ...rawData,
                        studio: rawData.studio || null,
                        genre: Array.isArray(rawData.genre) ? rawData.genre : []
                    };
                    // Set state anime
                    setAnimeList(transformedData);
                }
            } catch (err) {
                // Tangkap error tak terduga
                console.error('Unexpected error fetching anime:', err);
                toast.error("An unexpected error occurred.");
                setAnimeList(null);
            } finally {
                // Reset loading
                setIsLoadingAnime(false);
            }
        };

        // Panggil fungsi fetch
        fetchAnime();
    }, [slug]);

    // Effect untuk mengecek apakah anime ada di history user
    useEffect(() => {
        // Jika user dan anime sudah ada
        if (user && animeList) {
            setIsCheckingHistory(true);
            setIsInHistory(false);
            const supabase = createClient();

            // Fungsi cek history
            const checkHistory = async () => {
                try {
                    // Hitung jumlah record di history
                    const { count, error } = await supabase
                        .from('history')
                        .select('id', { count: 'exact', head: true })
                        .eq('user_id', user.id)
                        .eq('anime_id', animeList.id);

                    // Jika count > 0, berarti sudah ada di history
                    if (!error && count !== null && count > 0) {
                        setIsInHistory(true);
                    } else if (error) {
                        console.error('Error checking history:', error);
                    }
                } catch (err) {
                    console.error('Error checking history:', err);
                } finally {
                    setIsCheckingHistory(false);
                }
            };

            // Panggil fungsi cek history
            checkHistory();
        } else {
            // Reset jika user logout atau anime belum load
            setIsInHistory(false);
            setIsCheckingHistory(false);
        }
    }, [user, animeList]);

    // Handler untuk menambahkan ke history
    const addToHistory = () => {
        // Cek login
        if (!user) {
            toast.error("Please login to add to history");
            return;
        }
        // Validasi kondisi
        if (!animeList || isInHistory || isPending || isCheckingHistory) {
            return;
        }

        // Mulai transisi server action
        startTransition(async () => {
            try {
                // Panggil server action
                const result = await handleAddToHistory(animeList.id);
                // Cek hasil
                if (result.status === "error" || result.status === "warning") {
                    toast.error(result.message);
                } else {
                    toast.success(result.message);
                    // Update state lokal agar tombol berubah
                    setIsInHistory(true);
                }
            } catch (error) {
                toast.error("An unexpected error occurred");
                console.error("Add to history error:", error);
            }
        });
    };

    // Tampilan Loading
    if (isLoadingAnime) {
        return <div className="container mx-auto py-8 text-center text-foreground">Loading anime details...</div>;
    }
    // Tampilan Not Found
    if (!animeList) {
        return <div className="container mx-auto py-8 text-center text-destructive">Anime not found or failed to load.</div>;
    }

    // Render Halaman Utama
    return (
        // PERBAIKAN RESPONSIF: Padding px-4 md:px-8
        <div className="container mx-auto py-8 px-4 md:px-8 text-foreground">
            <Toaster richColors theme="dark" />
            
            {/* PERBAIKAN RESPONSIF: flex-col md:flex-row */}
            <div className="flex flex-col md:flex-row gap-8 md:gap-16 items-start w-full">
                
                {/* Gambar: Full width di mobile, 1/3 di desktop */}
                <div className="w-full md:w-1/3 flex-shrink-0 flex justify-center md:justify-start">
                    <div className="relative w-full max-w-[350px] md:max-w-none aspect-[2/3]"> {/* Batasi lebar gambar di mobile */}
                        <Image
                            src={animeList.image || '/placeholder.png'}
                            alt={animeList.name}
                            fill
                            sizes="(max-width: 768px) 100vw, 33vw"
                            className="object-cover rounded-lg shadow-lg"
                            priority
                        />
                    </div>
                </div>

                {/* Detail Konten */}
                <div className="w-full md:w-2/3">
                    {/* Judul Responsif */}
                    <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold mb-4 text-center md:text-left">
                        {animeList.name}
                    </h1>
                    
                    {/* Info Studio dan Genre */}
                    <div className="mb-6 flex flex-col sm:flex-row sm:items-center gap-y-3 gap-x-6 justify-center md:justify-start text-center md:text-left">
                        <p className="text-lg text-muted-foreground font-medium">{animeList.studio?.name || 'Unknown'}</p>
                        <div className="flex flex-wrap gap-2 justify-center md:justify-start">
                            {animeList.genre.map((g) => (
                                <span key={g.id} className="text-xs font-medium rounded border border-secondary bg-muted/20 text-foreground px-2 py-1">
                                    {g.name}
                                </span>
                            ))}
                        </div>
                    </div>
                    
                    {/* Deskripsi */}
                    <p className="mb-8 text-foreground/90 leading-relaxed text-base md:text-lg text-justify">
                        {animeList.description || "No description available."}
                    </p>

                    {/* Tombol Aksi */}
                    <div className="flex gap-4 items-center justify-center md:justify-start">
                        <Button
                            variant="secondary"
                            size="lg"
                            className={clsx(
                                "text-base md:text-lg py-6 font-bold cursor-pointer border transition-colors duration-200 w-full sm:w-auto", // w-full di mobile
                                "disabled:opacity-70 disabled:cursor-not-allowed",
                                // Ubah warna jika sudah di history
                                isInHistory
                                    ? "bg-green-600 border-green-700 text-white hover:bg-green-700" // Contoh warna sukses
                                    : "bg-secondary text-secondary-foreground hover:bg-secondary/80 border-secondary"
                            )}
                            onClick={addToHistory}
                            disabled={!user || isCheckingHistory || isPending || isInHistory}
                        >
                            {/* Teks tombol dinamis */}
                            { !user ? "Login to Add"
                                : isCheckingHistory ? "Checking..."
                                : isPending ? "Adding..."
                                : isInHistory ? "✓ In Watchlist"
                                : "Add to Watched History"
                            }
                        </Button>
                    </div>
                </div>
            </div>
        </div>
    );
};