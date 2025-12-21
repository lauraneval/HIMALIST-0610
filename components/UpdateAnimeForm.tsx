// Menandakan komponen ini dijalankan di sisi klien
"use client";

// Mengimpor tipe props
import { UpdateAnimeFormProps } from "@/lib/types";
// Mengimpor komponen Dialog UI
import { DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "./ui/dialog";
// Mengimpor komponen Label UI
import { Label } from "./ui/label";
// Mengimpor komponen Input UI
import { Input } from "./ui/input";
// Mengimpor komponen Checkbox UI
import { Checkbox } from "./ui/checkbox";
// Mengimpor komponen Textarea UI
import { Textarea } from "./ui/textarea";
// Mengimpor komponen Button UI
import { Button } from "./ui/button";
// Mengimpor FormEvent dan hooks React
import { FormEvent, useState } from "react";
// Mengimpor toast notification
import { toast } from "sonner";
// Mengimpor icon
import { Check, ChevronsUpDown } from "lucide-react";
// Mengimpor komponen Command UI untuk autocomplete
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
// Mengimpor komponen Popover UI
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
// Mengimpor server action update anime
import { handleUpdateAnime } from "@/actions/anime";
// Mengimpor utility cn
import { cn } from "@/lib/utils";

// Komponen form update anime
export default function UpdateAnimeForm({ anime, studios, genres, onSuccess }: UpdateAnimeFormProps){
    // State untuk status loading submit
    const [isSubmitting, setIsSubmitting] = useState(false);
    // State untuk status popover studio
    const [studioOpen, setStudioOpen] = useState(false);
    // State untuk nilai studio yang dipilih (default dari prop anime)
    const [studioValue, setStudioValue] = useState(anime.studio?.id.toString() || ""); 
    // State untuk genre yang dipilih (default dari prop anime)
    const [selectedGenreIds, setSelectedGenreIds] = useState<Set<string>>(
        new Set(anime.genre.map(g => g.id.toString()))
    );

    // Handler perubahan checkbox genre
    const handleGenreChange = (genreId: string) => {
        setSelectedGenreIds(prev => {
            // Buat set baru dari prev
            const next = new Set(prev);
            // Toggle selection
            if (next.has(genreId)) {
                next.delete(genreId);
            } else {
                next.add(genreId);
            }
            return next;
        });
    };

    // Handler submit form
    const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
        // Prevent default submission
        e.preventDefault();
        // Set loading true
        setIsSubmitting(true);
        
        try {
            // Ambil data form
            const formData = new FormData(e.currentTarget);
            
            // Hapus genre_ids lama dan tambahkan yang baru dari state
            formData.delete('genre_ids');
            selectedGenreIds.forEach(id => {
                formData.append('genre_ids', id);
            });

            // Panggil server action handleUpdateAnime
            const result = await handleUpdateAnime(formData);

            // Handle response
            if (result.status === "error" || result.status === "warning") {
                // Tampilkan error toast
                toast.error(result.message);
            } else {
                // Tampilkan success toast
                toast.success(result.message);
                // Panggil callback onSuccess
                onSuccess();
            }
        } catch (error) {
            // Handle unexpected error
            toast.error("An unexpected error occurred");
            console.error("Update anime error:", error);
        } finally {
            // Reset loading state
            setIsSubmitting(false);
        }
    };

    // Render komponen
    return (
        // PERBAIKAN RESPONSIF: Layout Dialog
        <DialogContent className="w-full max-w-[calc(100vw-2rem)] sm:max-w-lg bg-[#1e1e1e] border border-muted text-foreground p-4 sm:p-6 rounded-lg max-h-[90vh] flex flex-col">
            <DialogHeader className="text-left">
                <DialogTitle className="text-lg sm:text-xl text-center md:text-left xl:text-left">Update Anime</DialogTitle>
                <DialogDescription className="text-sm text-muted-foreground text-center md:text-left xl:text-left">
                    Edit the name for anime: {anime.name}
                </DialogDescription>
            </DialogHeader>

            {/* Container Scrollable untuk konten form */}
            <div className="flex-1 overflow-y-auto pr-2 -mr-2 py-2">
                <form onSubmit={handleSubmit} className="space-y-4">
                    {/* Hidden ID */}
                    <input type="hidden" name="id" value={anime.id} />
                    
                    {/* Field Nama Anime */}
                    <div className="grid w-full gap-1.5">
                        <Label htmlFor="name">New name</Label>
                        <Input 
                            id="name" 
                            name="name" 
                            placeholder="Insert new anime name" 
                            required 
                            defaultValue={anime.name} 
                            disabled={isSubmitting} 
                            className="bg-[#1e1e1e] border-muted text-foreground focus:ring-secondary focus:border-secondary"
                        />
                    </div>

                    {/* Field Pilih Studio (Combobox) */}
                    <div className="grid w-full gap-1.5">
                        <Label>Studio</Label>
                        <Popover open={studioOpen} onOpenChange={setStudioOpen}>
                            <PopoverTrigger asChild>
                                <Button
                                    variant="outline"
                                    role="combobox"
                                    aria-expanded={studioOpen}
                                    className="w-full justify-between bg-[#1e1e1e] border-muted text-foreground hover:bg-muted hover:text-foreground"
                                    disabled={isSubmitting}
                                >
                                    {studioValue
                                        ? studios.find((s) => s.id.toString() === studioValue)?.name
                                        : "Select or type studio..."}
                                    <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                                </Button>
                            </PopoverTrigger>
                            <PopoverContent className="w-[--radix-popover-trigger-width] p-0 bg-[#1e1e1e] border-muted">
                                <Command className="bg-transparent">
                                    <CommandInput 
                                        placeholder="Search studio..." 
                                        className="text-foreground placeholder:text-muted-foreground"
                                        onValueChange={(search) => {
                                            if (!studios.some(s => s.name.toLowerCase() === search.toLowerCase())) {
                                                // Optional: Reset if typing doesn't match
                                            }
                                        }}
                                    />
                                    <CommandList>
                                        <CommandEmpty>No studio found.</CommandEmpty>
                                        <CommandGroup>
                                            {studios.map((s) => (
                                                <CommandItem
                                                    key={s.id}
                                                    value={s.name}
                                                    onSelect={(currentName) => {
                                                        const selectedStudio = studios.find(studio => studio.name.toLowerCase() === currentName.toLowerCase());
                                                        if (selectedStudio) {
                                                            setStudioValue(selectedStudio.id.toString());
                                                        }
                                                        setStudioOpen(false);
                                                    }}
                                                    className="cursor-pointer hover:bg-muted aria-selected:bg-muted text-foreground"
                                                >
                                                    <Check className={cn("mr-2 h-4 w-4", studioValue === s.id.toString() ? "opacity-100" : "opacity-0")}/>
                                                    {s.name}
                                                </CommandItem>
                                            ))}
                                        </CommandGroup>
                                    </CommandList>
                                </Command>
                            </PopoverContent>
                        </Popover>
                        {/* Hidden input untuk menyimpan value studio */}
                        <input type="hidden" name="studio_id" value={studioValue} required />
                    </div>

                    {/* Field Pilih Genre (Checkbox Group) */}
                    <div className="grid w-full gap-1.5">
                        <Label>Genre</Label>
                        {/* Grid Genre Responsif */}
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 max-h-40 overflow-y-auto rounded-md border border-muted p-3 bg-[#1e1e1e]">
                            {genres?.map((g) => (
                                <div key={g.id} className="flex items-center space-x-2 p-1 rounded hover:bg-muted/10">
                                    <Checkbox
                                        id={`update-genre-${g.id}`}
                                        // name="genre_ids" // Kita handle manual di handleSubmit
                                        value={g.id.toString()}
                                        disabled={isSubmitting}
                                        checked={selectedGenreIds.has(g.id.toString())}
                                        onCheckedChange={() => handleGenreChange(g.id.toString())}
                                        className="border-muted data-[state=checked]:bg-secondary data-[state=checked]:border-secondary"
                                    />
                                    <Label htmlFor={`update-genre-${g.id}`} className="font-normal text-sm cursor-pointer flex-1">
                                        {g.name}
                                    </Label>
                                </div>
                            ))}
                        </div>
                    </div>
                    
                    {/* Field Image URL */}
                    <div className="grid w-full gap-1.5">
                        <Label htmlFor="image">Image URL</Label>
                        <Input 
                            id="image" 
                            name="image" 
                            placeholder="https://..." 
                            defaultValue={anime.image || ''} 
                            disabled={isSubmitting} 
                            className="bg-[#1e1e1e] border-muted"
                        />
                    </div>

                    {/* Field Description */}
                    <div className="grid w-full gap-1.5">
                        <Label htmlFor="description">Description</Label>
                        <Textarea 
                            id="description" 
                            name="description" 
                            placeholder="Insert new description" 
                            required 
                            defaultValue={anime.description || ''} 
                            className="resize-none h-24 sm:h-32 bg-[#1e1e1e] border-muted" 
                            disabled={isSubmitting}
                        />
                    </div>

                    {/* Footer Responsif */}
                    <DialogFooter className="gap-2 sm:gap-0 flex-col sm:flex-row mt-4 pt-2">
                        {/* Tombol Cancel */}
                        <DialogClose asChild>
                            <Button
                                type="button"
                                variant="outline"
                                className="w-full sm:w-auto cursor-pointer border border-secondary hover:bg-muted-foreground hover:text-background hover:border-foreground text-foreground"
                                disabled={isSubmitting}
                            >
                                Cancel
                            </Button>
                        </DialogClose>
                        {/* Tombol Submit */}
                        <Button 
                            type="submit" 
                            variant="secondary" 
                            className="w-full sm:w-auto cursor-pointer hover:bg-secondary-hover text-foreground" 
                            disabled={isSubmitting}
                        >
                            {isSubmitting ? "Updating..." : "Update"}
                        </Button>
                    </DialogFooter>
                </form>
            </div>
        </DialogContent>
    );
}