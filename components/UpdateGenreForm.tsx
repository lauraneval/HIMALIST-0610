"use client";

import { UpdateGenreFormProps } from "@/lib/types";
import { handleUpdateGenre } from "@/actions/genre";
import EntityForm from "./EntityForm";

export default function UpdateGenreForm({ genre, onSuccess }: UpdateGenreFormProps) {
    return (
        <EntityForm
            mode="update"
            entityName="genre"
            entityDisplayName="Genre"
            onSuccess={onSuccess}
            onSubmit={handleUpdateGenre}
            initialValue={genre.name}
            entityId={genre.id}
        />
    );
}