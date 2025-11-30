"use server";

import type { ActionResponse } from "@/lib/types";
import { handleAddEntity, handleUpdateEntity, handleDeleteEntity } from "../lib/actionHelpers";

export async function handleAddStudio(formData: FormData): Promise<ActionResponse> {
    return handleAddEntity(formData, "studio", "/admin/studio");
}

export async function handleUpdateStudio(formData: FormData): Promise<ActionResponse> {
    return handleUpdateEntity(formData, "studio", "/admin/studio");
}

export async function handleDeleteStudio(studioId: number): Promise<ActionResponse> {
    return handleDeleteEntity(studioId, "studio", "/admin/studio");
}
