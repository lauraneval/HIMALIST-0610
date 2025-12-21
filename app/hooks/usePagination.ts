// Mengimpor useState dari React
import { useState } from "react";

// Hook usePagination untuk mengelola state halaman
export function usePagination(initialLimit: number = 20) {
    // State halaman saat ini, default 1
    const [page, setPage] = useState(1);
    // State limit item per halaman
    const [limit] = useState(initialLimit);

    // Fungsi untuk menghitung total halaman
    const getTotalPages = (totalCount: number) => {
        // Pembulatan ke atas hasil bagi total item dengan limit
        return Math.ceil(totalCount / limit);
    };

    // Fungsi pindah halaman (sudah termasuk validasi & scroll)
    const onPageChange = (newPage: number, totalPages: number) => {
        // Validasi halaman valid (1 sampai totalPages)
        if (newPage >= 1 && newPage <= totalPages) {
            // Update state halaman
            setPage(newPage);
            // Scroll ke atas halaman dengan smooth behavior
            window.scrollTo({ top: 0, behavior: "smooth" });
        }
    };

    // Fungsi reset ke halaman 1 (berguna saat search berubah)
    const resetPage = () => setPage(1);

    // Mengembalikan state dan fungsi utilitas
    return {
        page,
        setPage, // Jika butuh set manual
        limit,
        onPageChange,
        resetPage,
        getTotalPages,
    };
}