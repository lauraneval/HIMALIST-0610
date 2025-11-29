"use server";

import { studioCrud } from "@/lib/crud/studio";

export async function handleAddStudio(formData: FormData) {
    return studioCrud.create(formData);
}

export async function handleUpdateStudio(formData: FormData) {
    return studioCrud.update(formData);
}

export async function handleDeleteStudio(id: number) {
    return studioCrud.delete(id);
}
