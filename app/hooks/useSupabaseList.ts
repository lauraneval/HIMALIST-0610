// Mengimpor hooks dari React
import { useCallback, useEffect, useState, useMemo, useRef } from "react";
// Mengimpor supabase client
import { createClient } from "@/utils/supabase/client";
// Mengimpor toast untuk notifikasi
import { toast } from "sonner";
// Mengimpor hook useDebounce
import { useDebounce } from "./useDebounce";
// Mengimpor hook usePagination
import { usePagination } from "./usePagination";

// Tipe opsi untuk hook useSupabaseList
type UseSupabaseListOptions<T> = {
    // Nama tabel di Supabase
    tableName: string;
    // Query select (default "*")
    selectQuery?: string;
    // Konfigurasi sorting
    orderBy?: { column: string; ascending?: boolean };
    // Kolom pencarian
    searchColumn?: string;
    // Nilai pencarian
    searchValue?: string;
    // Waktu debounce pencarian (ms)
    debounceMs?: number;
    // Jumlah item per halaman
    itemsPerPage?: number;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    // Filter tambahan custom
    additionalFilters?: (query: any) => any;
};

/**
 * Custom hook untuk fetch data dari Supabase dengan pagination, search, dan filtering
 * Menghilangkan duplikasi kode di semua list pages
 */
// Default sorting jika tidak ada opsi
const DEFAULT_ORDER_BY = { column: "created_at", ascending: false };

// Hook useSupabaseList
export function useSupabaseList<T>(options: UseSupabaseListOptions<T>) {
    // Destructuring options
    const {
        tableName,
        selectQuery = "*",
        orderBy,
        searchColumn,
        searchValue = "",
        debounceMs = 500,
        itemsPerPage = 20,
        additionalFilters,
    } = options;

    // State untuk data list
    const [data, setData] = useState<T[]>([]);
    // State loading, mulai true untuk initial load
    const [loading, setLoading] = useState(true); 
    // State total item (untuk pagination)
    const [total, setTotal] = useState(0);

    // Menggunakan debounce untuk nilai pencarian agar tidak spam request
    const debouncedSearch = useDebounce(searchValue, debounceMs);
    // Menggunakan hook pagination
    const { page, limit, onPageChange, resetPage, getTotalPages } = usePagination(itemsPerPage);
    
    // Memoize supabase client to prevent recreation on every render
    const supabase = useMemo(() => createClient(), []);
    
    // Memoize orderBy to prevent unnecessary re-renders
    const finalOrderBy = orderBy || DEFAULT_ORDER_BY;
    const memoizedOrderBy = useMemo(() => finalOrderBy, [finalOrderBy.column, finalOrderBy.ascending]);
    
    // Use ref to store additionalFilters to avoid dependency issues in useEffect/useCallback
    const additionalFiltersRef = useRef(additionalFilters);
    useEffect(() => {
        additionalFiltersRef.current = additionalFilters;
    }, [additionalFilters]);

    // Reset page ketika search berubah agar kembali ke halaman 1
    useEffect(() => {
        resetPage();
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [debouncedSearch]);

    // Fungsi fetch data utama
    const fetchData = useCallback(async () => {
        try {
            // Set loading true
            setLoading(true);
            // Bangun query dasar
            let query = supabase
                .from(tableName)
                // Select dengan hitung total 'exact'
                .select(selectQuery, { count: "exact" })
                // Ordering
                .order(memoizedOrderBy.column, { ascending: memoizedOrderBy.ascending ?? false })
                // Pagination range
                .range((page - 1) * limit, page * limit - 1);

            // Apply search filter jika ada searchColumn dan value tidak kosong
            if (searchColumn && debouncedSearch.trim() !== "") {
                query = query.ilike(searchColumn, `%${debouncedSearch}%`);
            }

            // Apply additional filters jika ada
            if (additionalFiltersRef.current) {
                query = additionalFiltersRef.current(query);
            }

            // Eksekusi query
            const { data: fetchedData, error, count } = await query;

            // Jika error, lempar
            if (error) throw error;

            // Update state data dan total
            setData((fetchedData as T[]) || []);
            setTotal(count || 0);
        } catch (err: unknown) {
            // Handle error
            if (err instanceof Error) {
                console.error(`Error fetching ${tableName}:`, err.message);
            } else {
                console.error("Unknown error:", err);
            }
            // Tampilkan toast error
            toast.error(`Failed to retrieve ${tableName} data`);
            // Reset data jika gagal
            setData([]);
            setTotal(0);
        } finally {
            // Set loading false
            setLoading(false);
        }
    // Dependency array untuk useCallback
    }, [page, debouncedSearch, limit, supabase, tableName, selectQuery, memoizedOrderBy, searchColumn]);

    // Trigger fetchData saat dependency berubah
    useEffect(() => {
        fetchData();
    }, [fetchData]);

    // Hitung total halaman
    const totalPages = getTotalPages(total);

    // Kembalikan data dan fungsi yang dibutuhkan komponen
    return {
        data,
        loading,
        total,
        totalPages,
        page,
        onPageChange,
        refetch: fetchData,
    };
}

