"use client";

import { DeleteAnimeProps } from "@/lib/types";
import { handleDeleteAnime } from "@/actions/anime";
import DeleteDialog from "./DeleteDialog";

export default function DeleteAnimeDialog({ anime, open, onOpenChange, onSuccess }: DeleteAnimeProps) {
    return (
        <DeleteDialog
            item={anime}
            open={open}
            onOpenChange={onOpenChange}
            onSuccess={onSuccess}
            onDelete={handleDeleteAnime}
            entityName="anime"
        />
    );
}