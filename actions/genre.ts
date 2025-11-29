"use server";

import { genreCrud } from "@/lib/crud/genre";

export async function handleAddGenre(formData: FormData) {
    return genreCrud.create(formData);
}

export async function handleUpdateGenre(formData: FormData) {
    return genreCrud.update(formData);
}

export async function handleDeleteGenre(id: number) {
    return genreCrud.delete(id);
}
