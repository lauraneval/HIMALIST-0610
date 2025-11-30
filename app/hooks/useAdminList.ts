import { useState } from "react";
import { useSupabaseList } from "./useSupabaseList";

type UseAdminListOptions<T> = {
    tableName: string;
    selectQuery?: string;
    orderBy?: { column: string; ascending?: boolean };
    searchColumn?: string;
    itemsPerPage?: number;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    additionalFilters?: (query: any) => any;
};

/**
 * Custom hook untuk admin list pages dengan CRUD operations
 * Menghilangkan duplikasi state management di anime, genre, studio pages
 */
export function useAdminList<T>(options: UseAdminListOptions<T>) {
    const [search, setSearch] = useState("");
    const [createDialog, setCreateDialog] = useState(false);
    const [selectedItem, setSelectedItem] = useState<{
        item: T;
        action: "edit" | "delete";
    } | null>(null);

    const listData = useSupabaseList<T>({
        ...options,
        searchValue: search,
    });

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

