"use client";

import { Button } from "@/components/ui/button";
import { AnimeWithDetails } from "@/lib/types";
import { createClient } from "@/utils/supabase/client";
import Image from "next/image";
import { useParams } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import { toast } from "sonner";
import { Toaster } from "@/components/ui/sonner";
import clsx from "clsx";
import { handleAddToHistory } from "@/actions/history";
import { useAuth } from "@/app/hooks/useAuth";

export default function DetailAnime() {
    const { slug } = useParams();
    const { user } = useAuth();
    const [animeList, setAnimeList] = useState<AnimeWithDetails | null>(null);
    const [isInHistory, setIsInHistory] = useState(false);
    const [isCheckingHistory, setIsCheckingHistory] = useState(true);
    const [isLoadingAnime, setIsLoadingAnime] = useState(true);
    const [isPending, startTransition] = useTransition();

    useEffect(() => {
        const supabase = createClient();
        const fetchAnime = async () => {
            if (!slug) {
                setAnimeList(null);
                setIsLoadingAnime(false);
                return;
            }

            const decodedSlug = decodeURIComponent(slug as string); // <-- FIX UTAMA

            setIsLoadingAnime(true);
            setAnimeList(null);

            try {
                const { data: animeData, error: animeError } = await supabase
                    .from('anime')
                    .select('*, studio(*), genre(*)')
                    .eq('slug', decodedSlug)  // <-- gunakan decoded
                    .maybeSingle();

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
                } else if (!animeData) {
                    console.warn('Anime not found for slug:', decodedSlug);
                    toast.error("Anime not found.");
                    setAnimeList(null);
                } else {
                    const rawData = animeData as unknown as AnimeWithDetails;
                    const transformedData: AnimeWithDetails = {
                        ...rawData,
                        studio: rawData.studio || null,
                        genre: Array.isArray(rawData.genre) ? rawData.genre : []
                    };
                    setAnimeList(transformedData);
                }
            } catch (err) {
                console.error('Unexpected error fetching anime:', err);
                toast.error("An unexpected error occurred.");
                setAnimeList(null);
            } finally {
                setIsLoadingAnime(false);
            }
        };

        fetchAnime();
    }, [slug]);

    useEffect(() => {
        if (user && animeList) {
            setIsCheckingHistory(true);
            setIsInHistory(false);
            const supabase = createClient();

            const checkHistory = async () => {
                try {
                    const { count, error } = await supabase
                        .from('history')
                        .select('id', { count: 'exact', head: true })
                        .eq('user_id', user.id)
                        .eq('anime_id', animeList.id);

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

            checkHistory();
        } else {
            setIsInHistory(false);
            setIsCheckingHistory(false);
        }
    }, [user, animeList]);

    const addToHistory = () => {
        if (!user) {
            toast.error("Please login to add to history");
            return;
        }
        if (!animeList || isInHistory || isPending || isCheckingHistory) {
            return;
        }

        startTransition(async () => {
            try {
                const result = await handleAddToHistory(animeList.id);
                if (result.status === "error" || result.status === "warning") {
                    toast.error(result.message);
                } else {
                    toast.success(result.message);
                    setIsInHistory(true);
                }
            } catch (error) {
                toast.error("An unexpected error occurred");
                console.error("Add to history error:", error);
            }
        });
    };

    if (isLoadingAnime) {
        return <div className="container mx-auto py-8 text-center text-foreground">Loading anime details...</div>;
    }
    if (!animeList) {
        return <div className="container mx-auto py-8 text-center text-destructive">Anime not found or failed to load.</div>;
    }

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
                    
                    <p className="mb-8 text-foreground/90 leading-relaxed text-base md:text-lg text-justify">
                        {animeList.description || "No description available."}
                    </p>

                    <div className="flex gap-4 items-center justify-center md:justify-start">
                        <Button
                            variant="secondary"
                            size="lg"
                            className={clsx(
                                "text-base md:text-lg py-6 font-bold cursor-pointer border transition-colors duration-200 w-full sm:w-auto", // w-full di mobile
                                "disabled:opacity-70 disabled:cursor-not-allowed",
                                isInHistory
                                    ? "bg-green-600 border-green-700 text-white hover:bg-green-700" // Contoh warna sukses
                                    : "bg-secondary text-secondary-foreground hover:bg-secondary/80 border-secondary"
                            )}
                            onClick={addToHistory}
                            disabled={!user || isCheckingHistory || isPending || isInHistory}
                        >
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