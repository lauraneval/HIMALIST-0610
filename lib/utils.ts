import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"


export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/**
 * Membuat slug dari string nama
 * @param name - Nama yang akan diubah menjadi slug
 * @returns String slug yang sudah diformat
 */
export function createSlug(name: string): string {
    return name
        .toLowerCase()
        .trim()
        .replaceAll(/[^a-z0-9\s-]/g, '')
        .replaceAll(/\s+/g, '-');
}
