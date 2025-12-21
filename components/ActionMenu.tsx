// Mengimpor komponen Button dari ui library
import { Button } from "@/components/ui/button";
// Mengimpor komponen-komponen DropdownMenu dari ui library
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuGroup,
    DropdownMenuItem,
    DropdownMenuLabel,
} from "@/components/ui/dropdown-menu";
// Mengimpor ikon Ellipsis dari lucide-react
import { Ellipsis } from "lucide-react";

// Mendefinisikan tipe props untuk komponen ActionMenu secara generik
type ActionMenuProps<T> = {
    // Item data yang akan dimanipulasi
    item: T;
    // Fungsi callback saat tombol edit diklik
    onEdit: (item: T) => void;
    // Fungsi callback saat tombol delete diklik
    onDelete: (item: T) => void;
// Menutup definisi tipe
};

/**
 * Reusable ActionMenu component untuk dropdown actions (Edit, Delete)
 * Menghilangkan duplikasi di semua admin list pages
 */
// Komponen ActionMenu yang menerima item dan handlers
export function ActionMenu<T>({ item, onEdit, onDelete }: ActionMenuProps<T>) {
    // Mengembalikan struktur DropdownMenu
    return (
        <DropdownMenu>
            {/* Trigger dropdown berupa tombol icon ghost */}
            <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="h-8 w-8">
                    <Ellipsis className="h-5 w-5" />
                </Button>
            </DropdownMenuTrigger>
            {/* Konten dropdown yang muncul saat ditrigger */}
            <DropdownMenuContent align="end" className="w-40 border-border text-foreground">
                {/* Label menu */}
                <DropdownMenuLabel>Actions</DropdownMenuLabel>
                {/* Pemisah visual */}
                <DropdownMenuSeparator />
                {/* Grup item dropdown */}
                <DropdownMenuGroup>
                    {/* Item menu untuk Update */}
                    <DropdownMenuItem onClick={() => onEdit(item)}>
                        Update
                    </DropdownMenuItem>
                    {/* Item menu untuk Delete dengan styling destruktif (merah) */}
                    <DropdownMenuItem
                        className="text-destructive"
                        onClick={() => onDelete(item)}
                    >
                        Delete
                    </DropdownMenuItem>
                </DropdownMenuGroup>
            </DropdownMenuContent>
        </DropdownMenu>
    // Menutup return
    );
// Menutup fungsi ActionMenu
}
