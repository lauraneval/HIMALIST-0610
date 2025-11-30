"use client";

import { DeleteStudioProps } from "@/lib/types";
import { handleDeleteStudio } from "@/actions/studio";
import DeleteDialog from "./DeleteDialog";

export default function DeleteStudioDialog({ studio, open, onOpenChange, onSuccess }: DeleteStudioProps) {
    return (
        <DeleteDialog
            item={studio}
            open={open}
            onOpenChange={onOpenChange}
            onSuccess={onSuccess}
            onDelete={handleDeleteStudio}
            entityName="studio"
        />
    );
}