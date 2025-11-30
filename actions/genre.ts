"use server";

import type { ActionResponse } from "@/lib/types";
import { handleAddEntity, handleUpdateEntity, handleDeleteEntity } from "../lib/actionHelpers";

export async function handleAddGenre(formData: FormData): Promise<ActionResponse> {
    return handleAddEntity(formData, "genre", "/admin/genre");
}

export async function handleUpdateGenre(formData: FormData): Promise<ActionResponse> {
    return handleUpdateEntity(formData, "genre", "/admin/genre");
}

export async function handleDeleteGenre(genreId: number): Promise<ActionResponse> {
    return handleDeleteEntity(genreId, "genre", "/admin/genre");
}