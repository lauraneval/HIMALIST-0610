"use server";

import { animeCrud } from "@/lib/crud/anime";

export async function handleAddAnime(formData: FormData) {
    return animeCrud.create(formData);
}

export async function handleUpdateAnime(formData: FormData) {
    return animeCrud.update(formData);
}

export async function handleDeleteAnime(id: number) {
    return animeCrud.delete(id);
}
