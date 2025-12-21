// Menandakan komponen ini dijalankan di sisi klien
"use client";

// Mengimpor komponen-komponen Dialog dari ui library
import { DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "./ui/dialog";
// Mengimpor komponen Label dari ui library
import { Label } from "./ui/label";
// Mengimpor komponen Input dari ui library
import { Input } from "./ui/input";
// Mengimpor komponen Button dari ui library
import { Button } from "./ui/button";
// Mengimpor komponen Textarea dari ui library
import { Textarea } from "./ui/textarea";
// Mengimpor hooks dan komponen React
import { FormEvent, useState, useEffect } from "react";
// Mengimpor toast untuk notifikasi
import { toast } from "sonner";
// Mengimpor server action handleInsertAnime
import { handleInsertAnime } from "@/actions/anime";
// Mengimpor tipe Genre dan Studio
import type { Genre, Studio } from "@/lib/types";
// Mengimpor komponen Checkbox
import { Checkbox } from "./ui/checkbox";
// Mengimpor komponen Select dan Item-nya
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
// Mengimpor library supabase client
import { createClient } from "@/utils/supabase/client";

// Mendefinisikan props untuk komponen InsertAnimeForm
interface InsertAnimeFormProps {
    // Callback ketika operasi sukses
    onSuccess: () => void;
    // Daftar studio
    studios: Studio[];
    // Daftar genre
    genres: Genre[];
}

// Komponen form untuk menambah anime baru
export default function InsertAnimeForm({ onSuccess, studios, genres }: InsertAnimeFormProps) {
    // State untuk status loading saat submit
    const [isSubmitting, setIsSubmitting] = useState(false);
    // State untuk menampilkan error validasi
    const [errors, setErrors] = useState<string[]>([]);
    // Inisialisasi client supabase
    const supabase = createClient();

    // Handler saat form disubmit
    const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
        // Mencegah reload halaman
        event.preventDefault();
        // Set status loading true
        setIsSubmitting(true);
        // Reset pesan error
        setErrors([]);

        // Mengambil data form
        const formData = new FormData(event.currentTarget);
        
        // Panggil server action handleInsertAnime
        const result = await handleInsertAnime(formData);

        // Jika ada error validasi field
        if (result.errors) {
            // Set error field ke state
            setErrors(Object.values(result.errors).flat());
            // Tampilkan error umum
            toast.error("Please check the form for errors");
        // Jika ada pesan error umum
        } else if (result.message && result.status === "error") {
            // Tampilkan pesan error
            toast.error(result.message);
        // Jika sukses
        } else {
            // Tampilkan pesan sukses
            toast.success("Anime added successfully");
            // Panggil callback onSuccess
            onSuccess();
        // Menutup blok if-else
        }
        
        // Set status loading false
        setIsSubmitting(false);
    // Menutup fungsi handleSubmit
    };

    // Render komponen
    return (
        // Konten Dialog
        <DialogContent className="w-full max-w-[calc(100vw-2rem)] sm:max-w-2xl max-h-[90vh] overflow-y-auto bg-[#1e1e1e] border border-muted text-foreground p-6 rounded-lg">
            // Form element dengan handler submit
            <form onSubmit={handleSubmit} className="space-y-4">
                // Header Dialog
                <DialogHeader className="text-left">
                    // Judul Dialog
                    <DialogTitle className="text-lg sm:text-xl font-semibold">Add Anime</DialogTitle>
                    // Deskripsi Dialog
                    <DialogDescription className="text-sm text-muted-foreground">
                        Insert new anime details. Click save when you're done.
                    </DialogDescription>
                </DialogHeader>

                // Tampilkan list error jika ada
                {errors.length > 0 && (
                    <div className="bg-destructive/10 text-destructive text-sm p-3 rounded-md">
                        <ul className="list-disc pl-5 space-y-1">
                            {errors.map((error, index) => (
                                <li key={index}>{error}</li>
                            ))}
                        </ul>
                    </div>
                // Menutup blok error
                )}

                // Grid layout untuk input fields
                <div className="grid gap-4 py-4">
                    {/* Input Title */}
                    <div className="grid grid-cols-1 sm:grid-cols-4 items-center gap-2 sm:gap-4">
                        <Label htmlFor="title" className="sm:text-right">Title</Label>
                        <Input id="title" name="title" className="col-span-1 sm:col-span-3 bg-background" required />
                    </div>

                    {/* Input Synopsis */}
                    <div className="grid grid-cols-1 sm:grid-cols-4 items-start gap-2 sm:gap-4">
                        <Label htmlFor="synopsis" className="sm:text-right pt-2">Synopsis</Label>
                        <Textarea id="synopsis" name="synopsis" className="col-span-1 sm:col-span-3 bg-background min-h-[100px]" required />
                    </div>

                    {/* Input Image URL */}
                    <div className="grid grid-cols-1 sm:grid-cols-4 items-center gap-2 sm:gap-4">
                        <Label htmlFor="image_url" className="sm:text-right">Image URL</Label>
                        <Input id="image_url" name="image_url" type="url" className="col-span-1 sm:col-span-3 bg-background" placeholder="https://..." />
                    </div>
                    
                    {/* Input Trailer URL */}
                    <div className="grid grid-cols-1 sm:grid-cols-4 items-center gap-2 sm:gap-4">
                        <Label htmlFor="trailer_url" className="sm:text-right">Trailer URL</Label>
                        <Input id="trailer_url" name="trailer_url" type="url" className="col-span-1 sm:col-span-3 bg-background" placeholder="https://youtube.com/..." />
                    </div>

                    {/* Grid dua kolom untuk detail numerik */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:ml-[25%]">
                        {/* Input Score */}
                        <div className="space-y-2">
                            <Label htmlFor="score">Score</Label>
                            <Input id="score" name="score" type="number" step="0.01" min="0" max="10" className="bg-background" required />
                        </div>
                        {/* Input Popularity */}
                        <div className="space-y-2">
                            <Label htmlFor="popularity">Popularity</Label>
                            <Input id="popularity" name="popularity" type="number" min="0" className="bg-background" required />
                        </div>
                        {/* Input Episodes */}
                        <div className="space-y-2">
                            <Label htmlFor="episodes">Episodes</Label>
                            <Input id="episodes" name="episodes" type="number" min="0" className="bg-background" />
                        </div>
                        {/* Input Duration */}
                        <div className="space-y-2">
                            <Label htmlFor="duration">Duration</Label>
                            <Input id="duration" name="duration" className="bg-background" placeholder="e.g. 24 min per ep" />
                        </div>
                    </div>

                    {/* Input Year */}
                    <div className="grid grid-cols-1 sm:grid-cols-4 items-center gap-2 sm:gap-4">
                        <Label htmlFor="year" className="sm:text-right">Year</Label>
                        <Input id="year" name="year" type="number" min="1900" max="2100" className="col-span-1 sm:col-span-3 bg-background" />
                    </div>

                    {/* Input Season */}
                    <div className="grid grid-cols-1 sm:grid-cols-4 items-center gap-2 sm:gap-4">
                        <Label htmlFor="season" className="sm:text-right">Season</Label>
                        <Select name="season">
                            <SelectTrigger className="col-span-1 sm:col-span-3 bg-background">
                                <SelectValue placeholder="Select season" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="Spring">Spring</SelectItem>
                                <SelectItem value="Summer">Summer</SelectItem>
                                <SelectItem value="Fall">Fall</SelectItem>
                                <SelectItem value="Winter">Winter</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>

                    {/* Input Studio */}
                    <div className="grid grid-cols-1 sm:grid-cols-4 items-center gap-2 sm:gap-4">
                        <Label htmlFor="studio_id" className="sm:text-right">Studio</Label>
                        <Select name="studio_id">
                            <SelectTrigger className="col-span-1 sm:col-span-3 bg-background">
                                <SelectValue placeholder="Select studio" />
                            </SelectTrigger>
                            <SelectContent>
                                {studios.map((studio) => (
                                    <SelectItem key={studio.id} value={studio.id.toString()}>
                                        {studio.name}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>

                    {/* Input Genres */}
                    <div className="grid grid-cols-1 sm:grid-cols-4 items-start gap-2 sm:gap-4">
                        <Label className="sm:text-right pt-2">Genres</Label>
                        <div className="col-span-1 sm:col-span-3 grid grid-cols-2 sm:grid-cols-3 gap-2 p-4 border rounded-md bg-background max-h-[200px] overflow-y-auto">
                            {genres.map((genre) => (
                                <div key={genre.id} className="flex items-center space-x-2">
                                    <Checkbox id={`genre-${genre.id}`} name="genre_ids" value={genre.id.toString()} />
                                    <Label htmlFor={`genre-${genre.id}`} className="text-sm font-normal cursor-pointer">
                                        {genre.name}
                                    </Label>
                                </div>
                            ))}
                        </div>
                    </div>
                // Menutup div grid utama
                </div>

                // Footer Dialog dengan tombol aksi
                <DialogFooter className="flex-col sm:flex-row gap-2">
                    {/* Tombol Cancel */}
                    <DialogClose asChild>
                        <Button type="button" variant="outline" disabled={isSubmitting}>
                            Cancel
                        </Button>
                    </DialogClose>
                    {/* Tombol Submit */}
                    <Button type="submit" variant="secondary" disabled={isSubmitting}>
                        {isSubmitting ? "Adding..." : "Add Anime"}
                    </Button>
                </DialogFooter>
            // Menutup form
            </form>
        // Menutup DialogContent
        </DialogContent>
    // Menutup return
    );
// Menutup fungsi InsertAnimeForm
}