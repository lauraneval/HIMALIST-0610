"use client";

import { DeleteGenreProps } from "@/lib/types";
import { handleDeleteGenre } from "@/actions/genre";
import DeleteDialog from "./DeleteDialog";

export default function DeleteGenreDialog({ genre, open, onOpenChange, onSuccess }: DeleteGenreProps) {
    return (
        <DeleteDialog
            item={genre}
            open={open}
            onOpenChange={onOpenChange}
            onSuccess={onSuccess}
            onDelete={handleDeleteGenre}
            entityName="genre"
        />
    );
}