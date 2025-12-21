// Mengimpor ikon Search dari lucide-react
import { Search } from "lucide-react";
// Mengimpor komponen Input dari ui library
import { Input } from "@/components/ui/input";

// Mendefinisikan tipe props untuk komponen AdminSearchBar
type AdminSearchBarProps = {
    // Nilai input pencarian
    value: string;
    // Callback saat nilai berubah
    onChange: (value: string) => void;
    // Placeholder input (opsional)
    placeholder?: string;
    // ClassName tambahan (opsional)
    className?: string;
// Menutup definisi tipe
};

/**
 * Simple SearchBar component untuk admin pages
 * Menghilangkan duplikasi search input di admin pages
 */
// Komponen AdminSearchBar untuk pencarian di halaman admin
export function AdminSearchBar({ value, onChange, placeholder = "Search...", className }: AdminSearchBarProps) {
    // Mengembalikan elemen div pembungkus
    return (
        // Elemen div pembungkus dengan className relatif dan tambahan className opsional
        <div className={`relative ${className || "w-full sm:w-[400px] lg:w-[500px]"}`}>
            {/* Ikon search yang diposisikan absolut */}
            // Ikon search dari lucide-react dengan className absolut dan ukuran tertentu
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            {/* Input field */}
            // Input field dengan type search, placeholder, value, dan onChange
            <Input
                // Type input search
                type="search"
                // Placeholder input
                placeholder={placeholder}
                // Nilai input
                value={value}
                // Callback saat nilai berubah
                onChange={(e) => onChange(e.target.value)}
                // ClassName input
                className="w-full bg-background border border-muted rounded-md h-10 pl-10 pr-4 placeholder-muted focus:ring-1 focus:ring-secondary focus:border-secondary"
            />
        </div>
    // Menutup return
    );
// Menutup fungsi AdminSearchBar
}
