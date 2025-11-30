"use client";

import DeleteAnimeDialog from "@/components/DeleteAnimeDialog";
import InsertAnimeForm from "@/components/InsertAnimeForm";
import { Button } from "@/components/ui/button";
import { Dialog, DialogTrigger } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import UpdateAnimeForm from "@/components/UpdateAnimeForm";
import { AnimeWithDetails, Genre, Studio } from "@/lib/types";
import { createClient } from "@/utils/supabase/client";
import { Loader2 } from "lucide-react";
import Image from "next/image";
import { useCallback, useEffect, useState } from "react";
import { Toaster } from "sonner";
import { Card } from "@/components/ui/card"; 
import { PaginationControls } from "@/components/PaginationControls";
import { useAdminList } from "@/app/hooks/useAdminList";
import { AdminSearchBar } from "@/components/AdminSearchBar";
import { ActionMenu } from "@/components/ActionMenu";

export default function AnimeList() {
    // Supporting data untuk forms
    const [studios, setStudio] = useState<Studio[]>([]);
    const [genres, setGenre] = useState<Genre[]>([]);
    const supabase = createClient();

    const {
        data: animes,
        loading,
        totalPages,
        page,
        onPageChange,
        search,
        setSearch,
        createDialog,
        setCreateDialog,
        selectedItem: selectedAnime,
        setSelectedItem: setSelectedAnime,
        refetch: fetchAnime,
    } = useAdminList<AnimeWithDetails>({
        tableName: "anime",
        selectQuery: "*, studio(*), genre(*)",
        searchColumn: "name",
        itemsPerPage: 20,
    });

    // Fetch Supporting Data (Studio & Genre)
    const fetchSupportingData = useCallback(async () => {
        try {
            const [{ data: studioData }, { data: genreData }] = await Promise.all([
                supabase.from("studio").select("*").order("name"),
                supabase.from("genre").select("*").order("name"),
            ]);
            setStudio(studioData || []);
            setGenre(genreData || []);
        } catch (err) {
            console.error("Error fetching studios/genres:", err);
        }
    }, [supabase]);

    // Initial Data Fetch
    useEffect(() => {
        fetchSupportingData();
    }, [fetchSupportingData]);


    return (
        <div className="container mx-auto py-8 px-4 md:px-8"> 
            <Toaster richColors theme="dark" />
            
            {/* Header & Controls */}
            <div className="mb-6 flex flex-col md:flex-row justify-between items-center gap-4">
                <h1 className="text-3xl font-bold text-foreground text-center md:text-left w-full md:w-auto">
                    Anime
                </h1>

                <AdminSearchBar
                    value={search}
                    onChange={setSearch}
                    placeholder="Search animes..."
                />

                <div className="flex flex-col sm:flex-row gap-4 w-full md:w-auto">
                    <Dialog open={createDialog} onOpenChange={setCreateDialog}>
                        <DialogTrigger asChild>
                            <Button className="w-full sm:w-auto font-bold bg-secondary hover:bg-secondary-hover text-foreground">
                                Add Anime
                            </Button>
                        </DialogTrigger>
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
                                <TableRow>
                                    <TableCell colSpan={5} className="py-10 text-center">
                                        <Loader2 className="animate-spin inline-block mr-2" /> Loading...
                                    </TableCell>
                                </TableRow>
                            ) : animes.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={5} className="text-center py-10 text-muted-foreground">No anime found</TableCell>
                                </TableRow>
                            ) : (
                                animes.map((anime) => (
                                    <TableRow key={anime.id} className="border-b border-border hover:bg-muted/20">
                                        <TableCell>
                                            <div className="flex items-center gap-3">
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
                                        <TableCell className="text-muted-foreground">{anime.studio?.name || "N/A"}</TableCell>
                                        <TableCell>
                                            <div className="flex flex-wrap gap-1 items-center">
                                                {anime.genre.slice(0, 3).map((g) => (
                                                    <span key={g.id} className="text-xs bg-muted text-muted-foreground px-2 py-0.5 rounded-full whitespace-nowrap">
                                                        {g.name}
                                                    </span>
                                                ))}
                                                {anime.genre.length > 3 && <span className="text-xs text-muted-foreground">+{anime.genre.length - 3}</span>}
                                            </div>
                                        </TableCell>
                                        
                                        <TableCell className="hidden xl:table-cell text-sm text-muted-foreground max-w-xs">
                                            <p className="line-clamp-2" title={anime.description || ""}>
                                                {anime.description || "No description"}
                                            </p>
                                        </TableCell>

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
                                            <ActionMenu
                                                item={anime}
                                                onEdit={(anime) => setSelectedAnime({ item: anime, action: "edit" })}
                                                onDelete={(anime) => setSelectedAnime({ item: anime, action: "delete" })}
                                            />
                                        </div>
                                        <p className="text-xs text-muted-foreground mb-2">{anime.studio?.name || "Unknown Studio"}</p>
                                        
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

            {/* Dialogs */}
            {selectedAnime && (
                <>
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