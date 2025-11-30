import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";

type AdminSearchBarProps = {
    value: string;
    onChange: (value: string) => void;
    placeholder?: string;
    className?: string;
};

/**
 * Simple SearchBar component untuk admin pages
 * Menghilangkan duplikasi search input di admin pages
 */
export function AdminSearchBar({ value, onChange, placeholder = "Search...", className }: AdminSearchBarProps) {
    return (
        <div className={`relative ${className || "w-full sm:w-[400px] lg:w-[500px]"}`}>
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
                type="search"
                placeholder={placeholder}
                value={value}
                onChange={(e) => onChange(e.target.value)}
                className="w-full bg-background border border-muted rounded-md h-10 pl-10 pr-4 placeholder-muted focus:ring-1 focus:ring-secondary focus:border-secondary"
            />
        </div>
    );
}

