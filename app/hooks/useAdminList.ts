// Mengimpor useState dari React
import { useState } from "react";
// Mengimpor hook useSupabaseList
import { useSupabaseList } from "./useSupabaseList";

// Tipe opsi untuk hook useAdminList
type UseAdminListOptions<T> = {
    // Nama tabel database
    tableName: string;
    // Query select (opsional)
    selectQuery?: string;
    // Konfigurasi sorting (opsional)
    orderBy?: { column: string; ascending?: boolean };
    // Kolom yang akan dicari (opsional)
    searchColumn?: string;
    // Jumlah item per halaman (opsional)
    itemsPerPage?: number;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    // Filter tambahan (opsional)
    additionalFilters?: (query: any) => any;
};

/**
 * Custom hook untuk admin list pages dengan CRUD operations
 * Menghilangkan duplikasi state management di anime, genre, studio pages
 */
// Hook useAdminList
export function useAdminList<T>(options: UseAdminListOptions<T>) {
    // State untuk nilai pencarian
    const [search, setSearch] = useState("");
    // State untuk kontrol dialog create
    const [createDialog, setCreateDialog] = useState(false);
    // State untuk item yang dipilih (edit/delete)
    const [selectedItem, setSelectedItem] = useState<{
        item: T;
        action: "edit" | "delete";
    } | null>(null);

    // Menggunakan hook useSupabaseList untuk fetch data
    const listData = useSupabaseList<T>({
        ...options,
        // Pass nilai search ke hook list
        searchValue: search,
    });

    // Mengembalikan data dan fungsi kontrol
    return {
        ...listData,
        search,
        setSearch,
        createDialog,
        setCreateDialog,
        selectedItem,
        setSelectedItem,
    };
}

