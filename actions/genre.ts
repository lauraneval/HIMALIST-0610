// Menandakan bahwa file ini dijalankan sebagai server component/action
"use server";

// Mengimpor tipe ActionResponse dari definisi tipe di folder lib
import type { ActionResponse } from "@/lib/types";
// Mengimpor fungsi bantuan untuk tambah, update, dan hapus entitas dari actionHelpers
import { handleAddEntity, handleUpdateEntity, handleDeleteEntity } from "../lib/actionHelpers";

// Mendefinisikan fungsi asinkron handleAddGenre untuk menangani penambahan data genre dari form
export async function handleAddGenre(formData: FormData): Promise<ActionResponse> {
    // Memanggil fungsi handleAddEntity untuk memproses data form sebagai 'genre' dan merevalidasi halaman admin genre
    return handleAddEntity(formData, "genre", "/admin/genre");
// Menutup blok fungsi handleAddGenre
}

// Mendefinisikan fungsi asinkron handleUpdateGenre untuk menangani pembaruan data genre dari form
export async function handleUpdateGenre(formData: FormData): Promise<ActionResponse> {
    // Memanggil fungsi handleUpdateEntity untuk memperbarui data 'genre' dan merevalidasi halaman admin genre
    return handleUpdateEntity(formData, "genre", "/admin/genre");
// Menutup blok fungsi handleUpdateGenre
}

// Mendefinisikan fungsi asinkron handleDeleteGenre untuk menangani penghapusan genre berdasarkan ID
export async function handleDeleteGenre(genreId: number): Promise<ActionResponse> {
    // Memanggil fungsi handleDeleteEntity untuk menghapus 'genre' dengan ID tertentu dan merevalidasi halaman admin genre
    return handleDeleteEntity(genreId, "genre", "/admin/genre");
// Menutup blok fungsi handleDeleteGenre
}