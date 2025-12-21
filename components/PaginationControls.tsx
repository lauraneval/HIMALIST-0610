// Menandakan komponen ini dijalankan di sisi klien
"use client";

// Mengimpor komponen Button dari UI library
import { Button } from "@/components/ui/button";
// Mengimpor tipe props untuk PaginationControls
import { PaginationControlsProps } from "@/lib/types";

// Komponen PaginationControls untuk navigasi halaman
export const PaginationControls = ({
    currentPage,
    totalPages,
    onPageChange,
}: PaginationControlsProps) => {
    // Render komponen
    return (
        // Container flex untuk tombol dan info halaman
        <div className="flex justify-center items-center gap-3 mt-6">
        {/* Tombol Previous */}
        <Button
            variant="outline"
            // Disabled jika di halaman pertama
            disabled={currentPage <= 1}
            // Handler klik: panggil onPageChange dengan halaman sebelumnya
            onClick={() => onPageChange(currentPage - 1, totalPages)}
            className="h-8 px-3 text-xs md:text-sm border-muted hover:bg-muted"
        >
            Prev
        </Button>

        {/* Info Halaman saat ini */}
        <span className="text-sm text-muted-foreground">
            Page <span className="text-foreground font-bold">{currentPage}</span> of{" "}
            {totalPages || 1}
        </span>

        {/* Tombol Next */}
        <Button
            variant="outline"
            // Disabled jika di halaman terakhir
            disabled={currentPage >= totalPages}
            // Handler klik: panggil onPageChange dengan halaman berikutnya
            onClick={() => onPageChange(currentPage + 1, totalPages)}
            className="h-8 px-3 text-xs md:text-sm border-muted hover:bg-muted"
        >
            Next
        </Button>
        {/* Menutup div container */}
        </div>
    // Menutup return
    );
// Menutup fungsi PaginationControls
};
