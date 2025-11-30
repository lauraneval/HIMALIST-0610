"use client";

import { InsertGenreFormProps } from "@/lib/types";
import { handleAddGenre } from "@/actions/genre";
import EntityForm from "./EntityForm";

export default function InsertGenreForm({ onSuccess }: InsertGenreFormProps) {
    return (
        <EntityForm
            mode="add"
            entityName="genre"
            entityDisplayName="Genre"
            onSuccess={onSuccess}
            onSubmit={handleAddGenre}
        />
    );
}