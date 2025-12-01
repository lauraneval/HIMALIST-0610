"use client";

import { Button } from "./ui/button";
import { useState } from "react";
import { toast } from "sonner";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "./ui/dialog";
import type { ActionResponse } from "@/lib/types";

type DeleteDialogProps<T extends { id: number; name: string }> = {
    item: T;
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onSuccess: () => void;
    onDelete: (id: number) => Promise<ActionResponse>;
    entityName: string;
};

/**
 * Generic Delete Dialog component
 * Menghilangkan duplikasi di DeleteGenreDialog, DeleteStudioDialog, DeleteAnimeDialog
 */
export default function DeleteDialog<T extends { id: number; name: string }>({
    item,
    open,
    onOpenChange,
    onSuccess,
    onDelete,
    entityName,
}: DeleteDialogProps<T>) {
    const [isDeleting, setIsDeleting] = useState(false);

    const handleDelete = async () => {
        setIsDeleting(true);
        try {
            const result = await onDelete(item.id);

            if (result.status === "error" || result.status === "warning") {
                toast.error(result.message);
            } else {
                toast.success(result.message);
                onSuccess();
                onOpenChange(false);
            }
        } catch (error) {
            toast.error("An unexpected error occurred");
            console.error(`Delete ${entityName} error:`, error);
        } finally {
            setIsDeleting(false);
        }
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="w-full max-w-[calc(100vw-2rem)] sm:max-w-md bg-[#1e1e1e] border border-muted text-foreground p-6 rounded-lg">
                <DialogHeader className="text-left">
                    <DialogTitle className="text-lg sm:text-xl text-center md:text-left xl:text-left">
                        Are you absolutely sure?
                    </DialogTitle>
                    <DialogDescription className="text-sm text-muted-foreground text-center md:text-left xl:text-left">
                        This action cannot be undone. This will permanently delete the {entityName}: <strong>{item.name}</strong>
                    </DialogDescription>
                </DialogHeader>

                <DialogFooter className="gap-2 sm:gap-0 flex-col sm:flex-row mt-4">
                    <DialogClose asChild>
                        <Button
                            variant="outline"
                            className="w-full sm:w-auto cursor-pointer border border-secondary hover:bg-muted-foreground hover:text-background hover:border-foreground text-foreground"
                            disabled={isDeleting}
                        >
                            Cancel
                        </Button>
                    </DialogClose>
                    <Button
                        variant="destructive"
                        className="w-full sm:w-auto cursor-pointer hover:bg-destructive-foreground text-foreground"
                        onClick={handleDelete}
                        disabled={isDeleting}
                    >
                        {isDeleting ? "Deleting..." : "Delete"}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}




