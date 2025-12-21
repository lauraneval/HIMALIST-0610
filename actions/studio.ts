// Menandakan bahwa file ini dijalankan sebagai server component/action
"use server";

// Mengimpor tipe ActionResponse dari definisi tipe di folder lib
import type { ActionResponse } from "@/lib/types";
// Mengimpor fungsi bantuan untuk tambah, update, dan hapus entitas dari actionHelpers
import { handleAddEntity, handleUpdateEntity, handleDeleteEntity } from "../lib/actionHelpers";

// Mendefinisikan fungsi asinkron handleAddStudio untuk menangani penambahan data studio dari form
export async function handleAddStudio(formData: FormData): Promise<ActionResponse> {
    // Memanggil fungsi handleAddEntity untuk memproses data form sebagai 'studio' dan merevalidasi halaman admin studio
    return handleAddEntity(formData, "studio", "/admin/studio");
// Menutup blok fungsi handleAddStudio
}

// Mendefinisikan fungsi asinkron handleUpdateStudio untuk menangani pembaruan data studio dari form
export async function handleUpdateStudio(formData: FormData): Promise<ActionResponse> {
    // Memanggil fungsi handleUpdateEntity untuk memperbarui data 'studio' dan merevalidasi halaman admin studio
    return handleUpdateEntity(formData, "studio", "/admin/studio");
// Menutup blok fungsi handleUpdateStudio
}

// Mendefinisikan fungsi asinkron handleDeleteStudio untuk menangani penghapusan studio berdasarkan ID
export async function handleDeleteStudio(studioId: number): Promise<ActionResponse> {
    // Memanggil fungsi handleDeleteEntity untuk menghapus 'studio' dengan ID tertentu dan merevalidasi halaman admin studio
    return handleDeleteEntity(studioId, "studio", "/admin/studio");
// Menutup blok fungsi handleDeleteStudio
}
