"use client";

import { UpdateStudioFormProps } from "@/lib/types";
import { handleUpdateStudio } from "@/actions/studio";
import EntityForm from "./EntityForm";

export default function UpdateStudioForm({ studio, onSuccess }: UpdateStudioFormProps) {
    return (
        <EntityForm
            mode="update"
            entityName="studio"
            entityDisplayName="Studio"
            onSuccess={onSuccess}
            onSubmit={handleUpdateStudio}
            initialValue={studio.name}
            entityId={studio.id}
        />
    );
}