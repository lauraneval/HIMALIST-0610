import { useState } from "react";

export function usePagination(initialLimit: number = 20) {
    const [page, setPage] = useState(1);
    const [limit] = useState(initialLimit);

    // Fungsi untuk menghitung total halaman
    const getTotalPages = (totalCount: number) => {
        return Math.ceil(totalCount / limit);
    };

    // Fungsi pindah halaman (sudah termasuk validasi & scroll)
    const onPageChange = (newPage: number, totalPages: number) => {
        if (newPage >= 1 && newPage <= totalPages) {
        setPage(newPage);
        window.scrollTo({ top: 0, behavior: "smooth" });
        }
    };

    // Fungsi reset ke halaman 1 (berguna saat search berubah)
    const resetPage = () => setPage(1);

    return {
        page,
        setPage, // Jika butuh set manual
        limit,
        onPageChange,
        resetPage,
        getTotalPages,
    };
}