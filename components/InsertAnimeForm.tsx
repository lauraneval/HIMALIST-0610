"use client";

import { InsertAnimeFormProps } from "@/lib/types";
import { DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "./ui/dialog";
import { Label } from "./ui/label";
import { Input } from "./ui/input";
import { Checkbox } from "./ui/checkbox";
import { Textarea } from "./ui/textarea";
import { Button } from "./ui/button";
import { FormEvent, useState } from "react";
import { toast } from "sonner";
import { Check, ChevronsUpDown } from "lucide-react";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { handleAddAnime } from "@/actions/anime";
import { cn } from "@/lib/utils";

export default function InsertAnimeForm({ studios, genres, onSuccess }: InsertAnimeFormProps){
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [studioOpen, setStudioOpen] = useState(false);
    const [studioValue, setStudioValue] = useState("");

    const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setIsSubmitting(true);
        
        try {
            const formData = new FormData(e.currentTarget);
            const result = await handleAddAnime(formData);

            if (result.status === "error" || result.status === "warning") {
                toast.error(result.message);
            } else {
                toast.success(result.message);
                onSuccess();
            }
        } catch (error) {
            toast.error("An unexpected error occurred");
            console.error("Add anime error:", error);
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        // PERBAIKAN: Layout Responsif untuk Dialog
        <DialogContent className="w-full max-w-[calc(100vw-2rem)] sm:max-w-lg bg-[#1e1e1e] border border-muted text-foreground p-4 sm:p-6 rounded-lg max-h-[90vh] flex flex-col">
            <DialogHeader className="text-left">
                <DialogTitle className="text-lg sm:text-xl text-center md:text-left xl:text-left">Add Anime</DialogTitle>
                <DialogDescription className="text-sm text-muted-foreground text-center md:text-left xl:text-left">
                    Insert new anime details below
                </DialogDescription>
            </DialogHeader>
            
            {/* Container Scrollable untuk konten form */}
            <div className="flex-1 overflow-y-auto pr-2 -mr-2 py-2">
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid w-full gap-1.5">
                        <Label htmlFor="name">Name</Label>
                        <Input 
                            id="name" 
                            name="name" 
                            placeholder="Anime name" 
                            required 
                            disabled={isSubmitting}
                            className="bg-[#1e1e1e] border-muted" 
                        />
                    </div>
                    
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
                                    <CommandInput placeholder="Search studio..." className="text-foreground placeholder:text-muted-foreground" onValueChange={(search) => {
                                        if (!studios.some(s => s.name.toLowerCase() === search.toLowerCase())) {
                                            setStudioValue("");
                                        }
                                    }}/>
                                    <CommandList>
                                        <CommandEmpty>No studio found</CommandEmpty>
                                        <CommandGroup>
                                            {studios.map((s) => (
                                                <CommandItem
                                                    key={s.id}
                                                    value={s.name}
                                                    onSelect={(currentName) => {
                                                        const selectedStudio = studios.find(
                                                            (studio) => studio.name.toLowerCase() === currentName.toLowerCase()
                                                        );
                                                        if (selectedStudio) {
                                                            const selectedId = selectedStudio.id.toString();
                                                            setStudioValue(selectedId === studioValue ? "" : selectedId);
                                                        }
                                                        setStudioOpen(false);
                                                    }}
                                                    className="cursor-pointer hover:bg-muted aria-selected:bg-muted text-foreground"
                                                >
                                                    <Check
                                                        className={cn(
                                                            "mr-2 h-4 w-4",
                                                            studioValue === s.id.toString() ? "opacity-100" : "opacity-0"
                                                        )}
                                                    />
                                                    {s.name}
                                                </CommandItem>
                                            ))}
                                        </CommandGroup>
                                    </CommandList>
                                </Command>
                            </PopoverContent>
                        </Popover>
                        <input type="hidden" name="studio_id" value={studioValue} required />
                    </div>

                    <div className="grid w-full gap-1.5">
                        <Label>Genre</Label>
                        {/* Grid Genre Responsif: 2 kolom di HP, 3 di Desktop */}
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 max-h-32 overflow-y-auto rounded-md border border-muted p-3 bg-[#1e1e1e]">
                            {genres?.map((g) => (
                                <div key={g.id} className="flex items-center space-x-2 p-1 rounded hover:bg-muted/10">
                                    <Checkbox
                                        id={`genre-${g.id}`}
                                        name="genre_ids"
                                        value={g.id.toString()}
                                        disabled={isSubmitting}
                                        className="border-muted data-[state=checked]:bg-secondary data-[state=checked]:border-secondary"
                                    />
                                    <Label htmlFor={`genre-${g.id}`} className="font-normal text-sm cursor-pointer flex-1">
                                        {g.name}
                                    </Label>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="grid w-full gap-1.5">
                        <Label htmlFor="image">Image URL</Label>
                        <Input id="image" name="image" placeholder="https://..." disabled={isSubmitting} className="bg-[#1e1e1e] border-muted"/>
                    </div>

                    <div className="grid w-full gap-1.5">
                        <Label htmlFor="description">Description</Label>
                        <Textarea 
                            id="description" 
                            name="description" 
                            placeholder="Synopsis..." 
                            required 
                            className="resize-none h-24 sm:h-32 bg-[#1e1e1e] border-muted" 
                            disabled={isSubmitting}
                        />
                    </div>
                    
                    {/* Footer Pindah ke dalam form agar layout flow benar */}
                    <DialogFooter className="gap-2 sm:gap-0 flex-col sm:flex-row mt-4 pt-2">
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
                        <Button 
                            type="submit" 
                            variant="secondary" 
                            className="w-full sm:w-auto cursor-pointer hover:bg-secondary-hover text-foreground" 
                            disabled={isSubmitting}
                        >
                            {isSubmitting ? "Adding..." : "Add Anime"}
                        </Button>
                    </DialogFooter>
                </form>
            </div>
        </DialogContent>
    );
}