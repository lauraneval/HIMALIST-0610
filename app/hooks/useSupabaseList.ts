import { useCallback, useEffect, useState, useMemo, useRef } from "react";
import { createClient } from "@/utils/supabase/client";
import { toast } from "sonner";
import { useDebounce } from "./useDebounce";
import { usePagination } from "./usePagination";

type UseSupabaseListOptions<T> = {
    tableName: string;
    selectQuery?: string;
    orderBy?: { column: string; ascending?: boolean };
    searchColumn?: string;
    searchValue?: string;
    debounceMs?: number;
    itemsPerPage?: number;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    additionalFilters?: (query: any) => any;
};

/**
 * Custom hook untuk fetch data dari Supabase dengan pagination, search, dan filtering
 * Menghilangkan duplikasi kode di semua list pages
 */
const DEFAULT_ORDER_BY = { column: "created_at", ascending: false };

export function useSupabaseList<T>(options: UseSupabaseListOptions<T>) {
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

    const [data, setData] = useState<T[]>([]);
    const [loading, setLoading] = useState(true); // Start with true for initial load
    const [total, setTotal] = useState(0);

    const debouncedSearch = useDebounce(searchValue, debounceMs);
    const { page, limit, onPageChange, resetPage, getTotalPages } = usePagination(itemsPerPage);
    
    // Memoize supabase client to prevent recreation on every render
    const supabase = useMemo(() => createClient(), []);
    
    // Memoize orderBy to prevent unnecessary re-renders
    const finalOrderBy = orderBy || DEFAULT_ORDER_BY;
    const memoizedOrderBy = useMemo(() => finalOrderBy, [finalOrderBy.column, finalOrderBy.ascending]);
    
    // Use ref to store additionalFilters to avoid dependency issues
    const additionalFiltersRef = useRef(additionalFilters);
    useEffect(() => {
        additionalFiltersRef.current = additionalFilters;
    }, [additionalFilters]);

    // Reset page ketika search berubah
    useEffect(() => {
        resetPage();
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [debouncedSearch]);

    const fetchData = useCallback(async () => {
        try {
            setLoading(true);
            let query = supabase
                .from(tableName)
                .select(selectQuery, { count: "exact" })
                .order(memoizedOrderBy.column, { ascending: memoizedOrderBy.ascending ?? false })
                .range((page - 1) * limit, page * limit - 1);

            // Apply search filter
            if (searchColumn && debouncedSearch.trim() !== "") {
                query = query.ilike(searchColumn, `%${debouncedSearch}%`);
            }

            // Apply additional filters
            if (additionalFiltersRef.current) {
                query = additionalFiltersRef.current(query);
            }

            const { data: fetchedData, error, count } = await query;

            if (error) throw error;

            setData((fetchedData as T[]) || []);
            setTotal(count || 0);
        } catch (err: unknown) {
            if (err instanceof Error) {
                console.error(`Error fetching ${tableName}:`, err.message);
            } else {
                console.error("Unknown error:", err);
            }
            toast.error(`Failed to retrieve ${tableName} data`);
            setData([]);
            setTotal(0);
        } finally {
            setLoading(false);
        }
    }, [page, debouncedSearch, limit, supabase, tableName, selectQuery, memoizedOrderBy, searchColumn]);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    const totalPages = getTotalPages(total);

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

