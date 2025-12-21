// Mengimpor fungsi clsx dan tipe ClassValue dari library clsx untuk menggabungkan class names
import { clsx, type ClassValue } from "clsx"
// Mengimpor fungsi twMerge dari library tailwind-merge untuk menggabungkan class Tailwind tanpa konflik
import { twMerge } from "tailwind-merge"


// Fungsi utilitas 'cn' (classname) untuk menggabungkan class names dengan cerdas
export function cn(...inputs: ClassValue[]) {
  // Menggabungkan inputs menggunakan clsx lalu di-merge dengan twMerge
  return twMerge(clsx(inputs))
// Menutup fungsi cn
}

/**
 * Membuat slug dari string nama
 * @param name - Nama yang akan diubah menjadi slug
 * @returns String slug yang sudah diformat
 */
// Fungsi untuk membuat URL slug dari string nama
export function createSlug(name: string): string {
    // Mengembalikan string yang sudah diproses
    return name
        // Mengubah semua huruf menjadi huruf kecil
        .toLowerCase()
        // Menghapus spasi di awal dan akhir string
        .trim()
        // Menghapus semua karakter selain huruf, angka, spasi, dan strip
        .replaceAll(/[^a-z0-9\s-]/g, '')
        // Mengganti satu atau lebih spasi dengan satu tanda strip (-)
        .replaceAll(/\s+/g, '-');
// Menutup fungsi createSlug
}

