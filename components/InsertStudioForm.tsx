"use client";

import { InsertStudioFormProps } from "@/lib/types";
import { handleAddStudio } from "@/actions/studio";
import EntityForm from "./EntityForm";

export default function InsertStudioForm({ onSuccess }: InsertStudioFormProps) {
    return (
        <EntityForm
            mode="add"
            entityName="studio"
            entityDisplayName="Studio"
            onSuccess={onSuccess}
            onSubmit={handleAddStudio}
        />
    );
}