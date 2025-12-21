// Menandakan komponen ini dijalankan di sisi klien
"use client";

// Mengimpor komponen dialog hapus anime
import DeleteAnimeDialog from "@/components/DeleteAnimeDialog";
// Mengimpor komponen form tambah anime
import InsertAnimeForm from "@/components/InsertAnimeForm";
// Mengimpor komponen Button
import { Button } from "@/components/ui/button";
// Mengimpor komponen Dialog dan Trigger-nya
import { Dialog, DialogTrigger } from "@/components/ui/dialog";
// Mengimpor komponen Table dan sub-komponennya
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
// Mengimpor komponen form update anime
import UpdateAnimeForm from "@/components/UpdateAnimeForm";
// Mengimpor tipe data AnimeWithDetails, Genre, dan Studio
import { AnimeWithDetails, Genre, Studio } from "@/lib/types";
// Mengimpor client supabase
import { createClient } from "@/utils/supabase/client";
// Mengimpor ikon Loader2
import { Loader2 } from "lucide-react";
// Mengimpor komponen Image dari Next.js
import Image from "next/image";
// Mengimpor hooks dari React
import { useCallback, useEffect, useState } from "react";
// Mengimpor komponen Toaster untuk notifikasi
import { Toaster } from "sonner";
// Mengimpor komponen Card
import { Card } from "@/components/ui/card"; 
// Mengimpor komponen PaginationControls
import { PaginationControls } from "@/components/PaginationControls";
// Mengimpor custom hook useAdminList
import { useAdminList } from "@/app/hooks/useAdminList";
// Mengimpor komponen AdminSearchBar
import { AdminSearchBar } from "@/components/AdminSearchBar";
// Mengimpor komponen ActionMenu
import { ActionMenu } from "@/components/ActionMenu";

// Halaman Manajemen Anime
export default function AnimeList() {
    // State untuk menyimpan data studios (untuk dropdown form)
    const [studios, setStudio] = useState<Studio[]>([]);
    // State untuk menyimpan data genres (untuk checkbox/multiselect form)
    const [genres, setGenre] = useState<Genre[]>([]);
    // Membuat instance supabase client
    const supabase = createClient();

    // Menggunakan custom hook useAdminList untuk manajemen state list (fetching, pagination, searching)
    const {
        data: animes, // Data anime yang di-fetch
        loading, // Status loading
        totalPages, // Total halaman
        page, // Halaman saat ini
        onPageChange, // Fungsi ganti halaman
        search, // Query pencarian
        setSearch, // Fungsi set query pencarian
        createDialog, // State dialog create terbuka
        setCreateDialog, // Fungsi set state dialog create
        selectedItem: selectedAnime, // Item yang dipilih (untuk edit/delete)
        setSelectedItem: setSelectedAnime, // Fungsi set item yang dipilih
        refetch: fetchAnime, // Fungsi refresh data
    } = useAdminList<AnimeWithDetails>({
        tableName: "anime", // Nama tabel di database
        selectQuery: "*, studio(*), genre(*)", // Query select dengan join studio dan genre
        searchColumn: "name", // Kolom yang dicari
        itemsPerPage: 20, // Jumlah item per halaman
    });

    // Fungsi fetch data pendukung (Studio & Genre) untuk form
    const fetchSupportingData = useCallback(async () => {
        try {
            // Fetch studio dan genre secara paralel
            const [{ data: studioData }, { data: genreData }] = await Promise.all([
                supabase.from("studio").select("*").order("name"),
                supabase.from("genre").select("*").order("name"),
            ]);
            // Set state data pendukung
            setStudio(studioData || []);
            setGenre(genreData || []);
        } catch (err) {
            console.error("Error fetching studios/genres:", err);
        }
    }, [supabase]);

    // Effect untuk load data pendukung saat mount
    useEffect(() => {
        fetchSupportingData();
    }, [fetchSupportingData]);


    // Render halaman
    return (
        // Container utama
        <div className="container mx-auto py-8 px-4 md:px-8"> 
            {/* Toaster untuk notifikasi */}
            <Toaster richColors theme="dark" />
            
            {/* Header & Controls */}
            <div className="mb-6 flex flex-col md:flex-row justify-between items-center gap-4">
                {/* Judul Halaman */}
                <h1 className="text-3xl font-bold text-foreground text-center md:text-left w-full md:w-auto">
                    Anime
                </h1>

                {/* Input Pencarian */}
                <AdminSearchBar
                    value={search}
                    onChange={setSearch}
                    placeholder="Search animes..."
                />

                {/* Tombol Add Anime */}
                <div className="flex flex-col sm:flex-row gap-4 w-full md:w-auto">
                    <Dialog open={createDialog} onOpenChange={setCreateDialog}>
                        <DialogTrigger asChild>
                            <Button className="w-full sm:w-auto font-bold bg-secondary hover:bg-secondary-hover text-foreground">
                                Add Anime
                            </Button>
                        </DialogTrigger>
                        {/* Form Tambah Anime */}
                        <InsertAnimeForm
                            studios={studios}
                            genres={genres}
                            onSuccess={() => {
                                setCreateDialog(false);
                                fetchAnime();
                            }}
                        />
                    </Dialog>
                </div>
            </div>

            {/* --- TAMPILAN DESKTOP (Tabel) --- */}
            <div className="hidden md:block border border-border rounded-lg shadow-lg overflow-hidden">
                <div className="max-h-[600px] overflow-y-auto scrollbar-thin scrollbar-thumb-muted scrollbar-track-transparent">
                    <Table>
                        <TableHeader>
                            <TableRow className="bg-background border-b border-border sticky top-0 z-10">
                                <TableHead className="text-foreground w-[30%] xl:w-[20%]">Anime</TableHead>
                                <TableHead className="text-foreground w-[20%] xl:w-[15%]">Studio</TableHead>
                                <TableHead className="text-foreground w-[35%] xl:w-[20%]">Genre</TableHead>
                                <TableHead className="hidden xl:table-cell text-foreground w-[30%]">Description</TableHead>
                                <TableHead className="text-right text-foreground w-[15%]">Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {loading ? (
                                // State Loading
                                <TableRow>
                                    <TableCell colSpan={5} className="py-10 text-center">
                                        <Loader2 className="animate-spin inline-block mr-2" /> Loading...
                                    </TableCell>
                                </TableRow>
                            ) : animes.length === 0 ? (
                                // State Kosong
                                <TableRow>
                                    <TableCell colSpan={5} className="text-center py-10 text-muted-foreground">No anime found</TableCell>
                                </TableRow>
                            ) : (
                                // Mapping Data Anime ke Baris Tabel
                                animes.map((anime) => (
                                    <TableRow key={anime.id} className="border-b border-border hover:bg-muted/20">
                                        <TableCell>
                                            <div className="flex items-center gap-3">
                                                {/* Gambar Thumbnail */}
                                                <div className="relative w-10 h-[60px] flex-shrink-0">
                                                    <Image
                                                        fill
                                                        src={anime.image || "/placeholder.png"}
                                                        alt={anime.name}
                                                        className="object-cover rounded"
                                                        sizes="40px"
                                                    />
                                                </div>
                                                <div className="flex flex-col">
                                                    <span className="font-medium line-clamp-1">{anime.name}</span>
                                                </div>
                                            </div>
                                        </TableCell>
                                        {/* Kolom Studio */}
                                        <TableCell className="text-muted-foreground">{anime.studio?.name || "N/A"}</TableCell>
                                        {/* Kolom Genre */}
                                        <TableCell>
                                            <div className="flex flex-wrap gap-1 items-center">
                                                {/* Menampilkan 3 genre pertama */}
                                                {anime.genre.slice(0, 3).map((g) => (
                                                    <span key={g.id} className="text-xs bg-muted text-muted-foreground px-2 py-0.5 rounded-full whitespace-nowrap">
                                                        {g.name}
                                                    </span>
                                                ))}
                                                {/* Indikator sisa genre */}
                                                {anime.genre.length > 3 && <span className="text-xs text-muted-foreground">+{anime.genre.length - 3}</span>}
                                            </div>
                                        </TableCell>
                                        
                                        {/* Kolom Deskripsi (Hidden di layar kecil) */}
                                        <TableCell className="hidden xl:table-cell text-sm text-muted-foreground max-w-xs">
                                            <p className="line-clamp-2" title={anime.description || ""}>
                                                {anime.description || "No description"}
                                            </p>
                                        </TableCell>

                                        {/* Kolom Aksi */}
                                        <TableCell className="text-right">
                                            <ActionMenu
                                                item={anime}
                                                onEdit={(anime) => setSelectedAnime({ item: anime, action: "edit" })}
                                                onDelete={(anime) => setSelectedAnime({ item: anime, action: "delete" })}
                                            />
                                        </TableCell>
                                    </TableRow>
                                ))
                            )}
                        </TableBody>
                    </Table>
                </div>
            </div>

            {/* --- TAMPILAN MOBILE (Card List) --- */}
            <div className="md:hidden space-y-4">
                {loading ? (
                    <div className="text-center py-10"><Loader2 className="animate-spin inline-block mr-2" /> Loading...</div>
                ) : animes.length === 0 ? (
                    <div className="text-center py-10 text-muted-foreground">No anime found</div>
                ) : (
                    animes.map((anime) => (
                        <Card key={anime.id} className="bg-card border-border overflow-hidden">
                            <div className="flex">
                                {/* Thumbnail Mobile */}
                                <div className="relative w-[100px] h-auto flex-shrink-0">
                                    <Image
                                        fill
                                        src={anime.image || "/placeholder.png"}
                                        alt={anime.name}
                                        className="object-cover"
                                        sizes="100px"
                                    />
                                </div>
                                <div className="flex-1 p-3 flex flex-col justify-between">
                                    <div>
                                        <div className="flex justify-between items-start gap-2">
                                            <h3 className="font-semibold text-sm line-clamp-2 mb-1 text-foreground">{anime.name}</h3>
                                            {/* Menu Aksi Mobile */}
                                            <ActionMenu
                                                item={anime}
                                                onEdit={(anime) => setSelectedAnime({ item: anime, action: "edit" })}
                                                onDelete={(anime) => setSelectedAnime({ item: anime, action: "delete" })}
                                            />
                                        </div>
                                        <p className="text-xs text-muted-foreground mb-2">{anime.studio?.name || "Unknown Studio"}</p>
                                        
                                        {/* Genre Mobile */}
                                        <div className="flex flex-wrap gap-1 mb-2 items-center">
                                            {anime.genre.slice(0, 2).map((g) => (
                                                <span key={g.id} className="text-[10px] bg-muted text-muted-foreground px-1.5 py-0.5 rounded-sm border border-border">
                                                    {g.name}
                                                </span>
                                            ))}
                                            {anime.genre.length > 2 && <span className="text-[10px] text-muted-foreground">+{anime.genre.length - 2}</span>}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </Card>
                    ))
                )}
            </div>

            {/* Pagination Controls (Menggunakan props dari hook) */}
            <PaginationControls 
                currentPage={page} 
                totalPages={totalPages} 
                onPageChange={onPageChange} 
            />

            {/* Dialogs Edit & Delete */}
            {selectedAnime && (
                <>
                    {/* Dialog Update */}
                    <Dialog open={selectedAnime.action === "edit"} onOpenChange={(open) => !open && setSelectedAnime(null)}>
                        <UpdateAnimeForm
                            anime={selectedAnime.item}
                            studios={studios}
                            genres={genres}
                            onSuccess={() => {
                                setSelectedAnime(null);
                                fetchAnime();
                            }}
                        />
                    </Dialog>

                    {/* Dialog Delete */}
                    <DeleteAnimeDialog
                        open={selectedAnime.action === "delete"}
                        onOpenChange={(open) => !open && setSelectedAnime(null)}
                        onSuccess={() => {
                            fetchAnime();
                            setSelectedAnime(null);
                        }}
                        anime={selectedAnime.item}
                    />
                </>
            )}
        </div>
    );
}