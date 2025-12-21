// Menandakan komponen ini dijalankan di sisi klien
"use client";

// Mengimpor fungsi createClient untuk Supabase client-side
import { createClient } from "@/utils/supabase/client";
// Mengimpor React, useEffect, dan useState
import React, { useEffect, useState } from "react";
// Mengimpor komponen Card dan sub-komponennya dari ui library
import { Card, CardContent, CardFooter } from "./ui/card";
// Mengimpor komponen Image dari Next.js untuk optimasi gambar
import Image from "next/image";
// Mengimpor tipe-tipe data anime
import { AnimeWithDetails, RecommendedAnime } from "@/lib/types";
// Mengimpor komponen Button
import { Button } from "./ui/button";
// Mengimpor Link untuk navigasi
import Link from "next/link";
// Mengimpor server action untuk mendapatkan rekomendasi anime
import { getAnimeRecommendations } from "@/actions/recommendation";
// Mengimpor hook kustom useAuth untuk data autentikasi
import { useAuth } from "@/app/hooks/useAuth";

// Komponen HeroSection untuk bagian atas dashboard
const HeroSection = () => (
    // Container utama Hero dengan tinggi responsif dan background image
    <div className="relative w-full h-[60vh] md:h-[70vh] rounded-lg overflow-hidden mb-12 shadow-2xl">
        {/* Layer background image dengan animasi pan */}
        <div
            className="absolute inset-0 bg-secondary bg-cover bg-center bg-no-repeat animate-bg-pan"
            style={{ backgroundImage: "url('/hero.png')" }}
        >
            {/* Overlay gelap transparan */}
            <div className="absolute inset-0 bg-black/30"></div>
        </div>

        {/* Teks dekoratif vertikal di sisi kanan */}
        <div className="absolute top-1/2 right-4 md:right-8 transform -translate-y-1/2 rotate-180 origin-center animate-slide-in-right">
            <h1
                className="text-4xl md:text-6xl font-black text-foreground opacity-80"
                style={{ writingMode: 'vertical-rl' }}
            >
                HIMALIST
            </h1>
        </div>

        {/* Konten teks utama Hero */}
        <div className="relative z-10 flex flex-col justify-end h-full p-6 md:p-10 lg:p-16">
            <div className="max-w-xl text-foreground animate-fade-in-up">
                {/* Judul utama */}
                <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-4 leading-tight">
                    Search Anime <br /> with your own taste!
                </h1>
                {/* Subjudul/Deskripsi */}
                <p className="text-lg md:text-xl text-orange-100 mb-8 max-w-md">
                    Designed to Help You Search any anime with your own preferences.
                </p>
                {/* Tombol CTA (Call to Action) */}
                <Link href="/gallery">
                    <Button
                        size="lg"
                        className="bg-foreground text-secondary-hover font-bold text-lg px-8 py-3 rounded-full hover:bg-orange-100 transition duration-300 animate-scale-pulse"
                    >
                        Start Exploring!
                    </Button>
                </Link>
            </div>
        </div>

        {/* Styling CSS lokal untuk animasi */}
        <style>{`
            @keyframes fadeInUp {
                from { opacity: 0; transform: translateY(20px); }
                to { opacity: 1; transform: translateY(0); }
            }
            @keyframes slideInRight {
                from { opacity: 0; transform: translateY(-50%) translateX(50px); }
                to { opacity: 1; transform: translateY(-50%) translateX(0); }
            }
            @keyframes scalePulse {
                0%, 100% { transform: scale(1); }
                50% { transform: scale(1.05); }
            }
            @keyframes bgPan {
                0% { background-position: 0% 50%; }
                50% { background-position: 100% 50%; }
                100% { background-position: 0% 50%; }
            }

            .animate-fade-in-up {
                animation: fadeInUp 1s ease-out forwards;
                opacity: 0;
            }
            .animate-slide-in-right {
                animation: slideInRight 1.2s ease-out forwards;
                opacity: 0;
            }
            .animate-scale-pulse {
                animation: scalePulse 2s infinite ease-in-out;
            }
            .animate-bg-pan {
                animation: bgPan 15s linear infinite alternate;
            }
        `}</style>
    {/* Menutup div HeroSection */}
    </div>
// Menutup definisi HeroSection
);

// Komponen utama Dashboard
export default function Dashboard() {
    // Mengambil data user dari hook useAuth
    const { user } = useAuth();
    // State untuk daftar anime terbaru
    const [recentAnimeList, setRecentAnimeList] = useState<AnimeWithDetails[]>([]);
    // State untuk daftar rekomendasi anime
    const [recommendedAnimeList, setRecommendedAnimeList] = useState<RecommendedAnime[]>([]);
    // State loading untuk anime terbaru
    const [isLoadingRecent, setIsLoadingRecent] = useState(true);
    // State loading untuk rekomendasi
    const [isLoadingRecs, setIsLoadingRecs] = useState(true);
    // State pesan status rekomendasi
    const [recMessage, setRecMessage] = useState("");

    // Effect untuk mengambil anime terbaru saat komponen mount
    useEffect(() => {
        // Set loading true
        setIsLoadingRecent(true);
        // Fungsi fetch anime terbaru
        const fetchAnime = async () => {
            try {
                // Query ke Supabase tabel 'anime'
                const { data, error } = await createClient()
                    .from('anime')
                    // Select semua kolom beserta relasi studio dan genre
                    .select('*, studio(*), genre(*)')
                    // Urutkan berdasarkan tanggal dibuat (terbaru)
                    .order('created_at', { ascending: false })
                    // Batasi 12 item
                    .limit(12);

                // Jika error, log error
                if (error) {
                    console.error('Error fetching anime:', error);
                // Jika sukses, update state
                } else {
                    setRecentAnimeList(data || []);
                // Menutup blok if-else
                }
            // Tangkap error tak terduga
            } catch (error) {
                console.error('Unexpected error fetching anime:', error);
            // Finally, set loading false
            } finally {
                setIsLoadingRecent(false);
            // Menutup blok try-catch-finally
            }
        // Menutup fungsi fetchAnime
        };

        // Panggil fungsi fetchAnime
        fetchAnime();
    // Menutup useEffect
    }, []);

    // Effect untuk mengambil rekomendasi anime jika user login
    useEffect(() => {
        // Fungsi fetch rekomendasi
        const fetchRecommendations = async () => {
            // Cek jika user ada
            if (user) {
                // Set loading true
                setIsLoadingRecs(true);
                // Reset pesan
                setRecMessage("");
                try {
                    // Panggil server action getAnimeRecommendations
                    const res = await getAnimeRecommendations(user.id);
                    // Jika status sukses
                    if (res.status === 'success') {
                        // Update state rekomendasi
                        setRecommendedAnimeList(res.recommendations || []);
                        // Jika list kosong, tampilkan pesan
                        if (!res.recommendations || res.recommendations.length === 0) {
                            setRecMessage(res.message || "No recommendations available yet.");
                        // Menutup blok if kosong
                        }
                    // Jika status selain sukses (error/warning)
                    } else {
                        console.error("Error fetching recommendations:", res.message);
                        setRecMessage(res.message);
                    // Menutup blok if-else status
                    }
                // Tangkap error
                } catch (err) {
                    console.error("Failed to fetch recommendations", err);
                    setRecMessage("Failed to load recommendations.");
                // Finally set loading false
                } finally {
                    setIsLoadingRecs(false);
                // Menutup blok try-catch-finally
                }
            // Jika user tidak login
            } else {
                // Kosongkan list dan set pesan login
                setRecommendedAnimeList([]);
                setRecMessage("Please login to see personalized recommendations.");
                setIsLoadingRecs(false);
            // Menutup blok if-else user
            }
        // Menutup fungsi fetchRecommendations
        };

        // Panggil fungsi fetchRecommendations
        fetchRecommendations();
    // Dependency array: jalankan ulang jika user berubah
    }, [user]);

    // Render komponen Dashboard
    return (
        // Container utama
        <div className="container mx-auto py-8 px-4 sm:px-6 lg:px-8">
            {/* Bagian Hero */}
            <HeroSection />
            
            {/* Section Anime Terbaru */}
            <section className="mb-12">
                <div className="flex justify-between items-center mb-6">
                    <h2 className="text-3xl font-bold text-foreground">Recent Added Anime</h2>
                    <Link href="/gallery" className="text-secondary hover:text-secondary-hover text-sm font-medium hover:underline">
                        View All
                    </Link>
                </div>
                
                {/* Tampilan Loading */}
                {isLoadingRecent ? (
                    <p className="text-center text-muted-foreground">Loading recent anime...</p>
                ) : (
                    // Grid Layout untuk kartu anime
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4"> 
                        {/* Mapping data anime terbaru */}
                        {recentAnimeList.map((anime) => (
                            <Card
                                key={anime.id}
                                className="group flex flex-col justify-between bg-[#2a2a2a] border border-muted rounded-lg text-foreground hover:scale-[1.03] transition-transform duration-300 shadow-lg overflow-hidden h-full"
                            >
                                {/* Konten Kartu */}
                                <CardContent className="p-0 flex flex-col flex-grow">
                                    {/* Link Gambar Anime */}
                                    <Link href={`/anime/${anime.slug || anime.id}`} className="block relative w-full aspect-[2/3] overflow-hidden">
                                        <Image
                                            src={anime.image || '/placeholder.png'}
                                            alt={anime.name}
                                            fill
                                            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 16.6vw"
                                            className="object-cover transition-transform duration-500 group-hover:scale-110"
                                        />
                                        {/* Overlay gradient saat hover */}
                                        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end justify-center pb-4">
                                            <span className="text-white font-semibold text-sm px-2 py-1 bg-secondary rounded-md shadow-md transform translate-y-4 group-hover:translate-y-0 transition-transform duration-300">
                                                View Details
                                            </span>
                                        </div>
                                    </Link>
                                    
                                    {/* Info Anime */}
                                    <div className="p-3 flex flex-col flex-grow">
                                        <h4 className="font-bold text-sm mb-1 line-clamp-2 leading-tight group-hover:text-secondary transition-colors">
                                            {anime.name}
                                        </h4>
                                        {/* Studio name → hidden on mobile */}
                                        <p className="text-xs text-muted-foreground mb-2 hidden md:block">
                                            {anime.studio?.name || 'Unknown Studio'}
                                        </p>

                                        {/* Genre → hidden on mobile */}
                                        <div className="flex flex-wrap gap-1 mt-auto pt-2 hidden md:flex">
                                            {anime.genre.length > 0 ? (
                                            anime.genre.slice(0, 3).map((g) => (
                                                <span
                                                key={g.id}
                                                className="bg-muted text-muted-foreground text-[10px] px-2 py-0.5 rounded-full"
                                                >
                                                {g.name}
                                                </span>
                                            ))
                                            ) : (
                                            <span className="text-xs text-muted-foreground italic">No Genre</span>
                                            // Menutup blok if-else genre
                                            )}
                                        </div>
                                    </div>
                                </CardContent>

                                {/* View Details Button → hidden on mobile */}
                                <CardFooter className="p-3 border-t border-muted hidden md:block">
                                    <Link href={`/anime/${anime.slug || anime.id}`} className="w-full">
                                    <Button
                                        variant="outline"
                                        className="w-full font-semibold text-xs py-1.5 h-auto border-neutral-600 hover:bg-neutral-700"
                                    >
                                        View Details
                                    </Button>
                                    </Link>
                                </CardFooter>
                            </Card>
                        // Menutup map
                        ))}
                    </div>
                // Menutup kondisi isLoadingRecent
                )}
                {/* Pesan jika tidak ada anime */}
                {!isLoadingRecent && recentAnimeList.length === 0 && (
                    <p className="text-center text-muted-foreground">No anime found</p>
                // Menutup blok kondisi empty list
                )}
            </section>
            
            {/* Section Rekomendasi */}
            <section className="mb-12">
                <h2 className="text-3xl font-bold mb-8 text-center text-foreground">Recommended For You</h2>
                {/* Kondisional rendering berdasarkan loading dan status user */}
                {isLoadingRecs ? (
                    <p className="text-center text-muted-foreground">Loading recommendations...</p>
                ) : !user ? (
                    <p className="text-center text-muted-foreground">{recMessage}</p>
                ) : recommendedAnimeList.length === 0 ? (
                    <p className="text-center text-muted-foreground">{recMessage}</p>
                ) : (
                    // Grid layout untuk rekomendasi
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4"> 
                        {/* Mapping list rekomendasi */}
                        {recommendedAnimeList.map((anime) => (
                            <Card
                                key={anime.id}
                                className="flex flex-col justify-between bg-[#2a2a2a] border border-muted rounded-lg text-foreground hover:scale-[1.03] transition-transform duration-300 shadow-lg overflow-hidden"
                            >
                                <CardContent className="p-0 flex flex-col flex-grow">
                                    <Link href={`/anime/${anime.slug || anime.id}`} className="block relative w-full aspect-[2/3]">
                                        <Image
                                            src={anime.image || '/placeholder.png'}
                                            alt={anime.name}
                                            fill
                                            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 16.6vw"
                                            className="object-cover"
                                        />
                                        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                                    </Link>
                                    <div className="p-3 flex flex-col flex-grow">
                                        <h4 className="font-semibold text-sm mb-0.5 break-words line-clamp-2 leading-tight">
                                            {anime.name}
                                        </h4>
                                        <p className="text-xs text-muted-foreground mt-auto pt-1">
                                            {anime.studio?.name || 'Unknown Studio'}
                                        </p>
                                    </div>
                                </CardContent>
                            </Card>
                        // Menutup map
                        ))}
                    </div>
                // Menutup blok if-else rekomendasi
                )}
            </section>
        </div>
    // Menutup return Dashboard
    );
// Menutup fungsi Dashboard
}