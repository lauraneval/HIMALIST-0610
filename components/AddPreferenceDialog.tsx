"use client";

import { useState, useTransition, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogClose } from "@/components/ui/dialog";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { ScrollArea } from "@/components/ui/scroll-area";
import { toast } from "sonner";
import { Genre } from "@/lib/types";
import { handleAddPreferences } from "@/actions/preference";

type AddPreferenceDialogProps = {
    type: 'like' | 'dislike';
    allGenres: Genre[];
    excludeGenreIds: Set<number>;
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onSuccess: () => void;
};

export default function AddPreferenceDialog({ type, allGenres, excludeGenreIds, open, onOpenChange, onSuccess }: AddPreferenceDialogProps) {
    const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set());
    const [isPending, startTransition] = useTransition();

    const availableGenres = allGenres.filter(
        (genre) => !excludeGenreIds.has(genre.id)
    );

    const handleCheckboxChange = (genreId: number, checked: boolean | 'indeterminate') => {
        setSelectedIds((prev) => {
            const next = new Set(prev);
            if (checked === true) {
                next.add(genreId);
            } else {
                next.delete(genreId);
            }
            return next;
        });
    };

    const handleAddSelected = () => {
        if (selectedIds.size === 0) {
            toast.info("Please select at least one genre");
            return;
        }

        startTransition(async () => {
            let successCount = 0;
            let warningCount = 0;
            const promises = Array.from(selectedIds).map(genreId =>
                handleAddPreferences(genreId, type)
            );

            const results = await Promise.all(promises);

            results.forEach(result => {
                if (result.status === 'success') {
                    successCount++;
                } else if (result.status === 'warning') {
                    warningCount++;
                } else if (result.status === 'error') {
                    toast.error(result.message);
                }
            });

            if (successCount > 0) {
                toast.success(`${successCount} genre(s) added successfully`);
                setSelectedIds(new Set());
                onSuccess();
                onOpenChange(false);
            } else if (warningCount > 0 && results.every(r => r.status === 'warning')) {
                toast.info("Selected genres were already in the list");
                setSelectedIds(new Set());
                onOpenChange(false);
            } else if (warningCount > 0) {
                toast.warning(`Some genres were already in the list. ${successCount > 0 ? `${successCount} genre(s) added successfully.` : ''}`);
                if (successCount > 0) {
                    setSelectedIds(new Set());
                    onSuccess();
                    onOpenChange(false);
                }
            }
        });
    };

    useEffect(() => {
        setSelectedIds(new Set());
    }, [open]);

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            {/* PERUBAHAN RESPONSIF:
                - w-full: Mengisi lebar di layar kecil
                - max-w-[calc(100vw-2rem)]: Mencegah dialog menempel di tepi layar HP
                - sm:max-w-md: Lebar tetap di layar sm ke atas
            */}
            <DialogContent className="w-full max-w-[calc(100vw-2rem)] sm:max-w-md bg-[#1e1e1e] border border-muted text-foreground p-4 sm:p-6 rounded-lg">
                <DialogHeader className="text-left">
                    <DialogTitle className="text-lg sm:text-xl text-center md:text-left xl:text-left">Add {type === 'like' ? 'Liked' : 'Disliked'} Genres</DialogTitle>
                    <DialogDescription className="text-sm text-muted-foreground text-center md:text-left xl:text-left">
                        Select genres to add to your {type} list
                    </DialogDescription>
                </DialogHeader>
                
                {/* Scrollable list of checkboxes */}
                <ScrollArea className="max-h-[50vh] pr-2 sm:pr-4 -mr-2 sm:-mr-4">
                    {/* Grid 1 kolom di HP, 2 kolom di sm ke atas */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 py-2 sm:py-4 pr-4">
                        {availableGenres.length === 0 ? (
                            <p className="col-span-1 sm:col-span-2 text-center text-muted-foreground text-sm py-4">No more genres to add</p>
                        ) : (
                            availableGenres.map((genre) => (
                                <div key={genre.id} className="flex items-center space-x-2 p-1 rounded hover:bg-muted/10">
                                    <Checkbox
                                        id={`add-${type}-${genre.id}`}
                                        checked={selectedIds.has(genre.id)}
                                        onCheckedChange={(checked) => handleCheckboxChange(genre.id, checked)}
                                        disabled={isPending}
                                    />
                                    <Label 
                                        htmlFor={`add-${type}-${genre.id}`} 
                                        className="font-normal text-sm cursor-pointer flex-1"
                                    >
                                        {genre.name}
                                    </Label>
                                </div>
                            ))
                        )}
                    </div>
                </ScrollArea>
                
                <DialogFooter className="gap-2 sm:gap-0 flex-col sm:flex-row mt-4">
                    <DialogClose asChild>
                        <Button
                            type="button"
                            variant="outline"
                            className="cursor-pointer border border-secondary hover:bg-muted-foreground hover:text-background hover:border-foreground w-full sm:w-auto"
                            disabled={isPending}
                            >
                                Cancel
                        </Button>
                    </DialogClose>
                    <Button
                        onClick={handleAddSelected}
                        disabled={isPending || selectedIds.size === 0}
                        className="bg-secondary hover:bg-secondary-hover text-foreground w-full sm:w-auto" // Style Add button
                    >
                        {isPending ? "Adding..." : `Add Selected (${selectedIds.size})`}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}