"use client";

import { Button } from "@/components/ui/button";
import { PaginationControlsProps } from "@/lib/types";

export const PaginationControls = ({
    currentPage,
    totalPages,
    onPageChange,
}: PaginationControlsProps) => {
    return (
        <div className="flex justify-center items-center gap-3 mt-6">
        <Button
            variant="outline"
            disabled={currentPage <= 1}
            onClick={() => onPageChange(currentPage - 1, totalPages)}
            className="h-8 px-3 text-xs md:text-sm border-muted hover:bg-muted"
        >
            Prev
        </Button>

        <span className="text-sm text-muted-foreground">
            Page <span className="text-foreground font-bold">{currentPage}</span> of{" "}
            {totalPages || 1}
        </span>

        <Button
            variant="outline"
            disabled={currentPage >= totalPages}
            onClick={() => onPageChange(currentPage + 1, totalPages)}
            className="h-8 px-3 text-xs md:text-sm border-muted hover:bg-muted"
        >
            Next
        </Button>
        </div>
    );
};
