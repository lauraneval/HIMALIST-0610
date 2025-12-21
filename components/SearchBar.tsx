// Menandakan komponen ini dijalankan di sisi klien
"use client";

// Mengimpor ikon Search dari lucide-react
import { Search } from "lucide-react";
// Mengimpor useRouter dari next/navigation
import { useRouter } from "next/navigation";
// Mengimpor hook useState dan useRef dari React
import { useState, useRef } from "react";
// Mengimpor komponen-komponen Command dari UI library
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
// Mengimpor komponen Popover dari UI library
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
// Mengimpor komponen Button
import { Button } from "./ui/button";

// Tipe data sederhana untuk Anime yang digunakan di search bar
type SimpleAnime = {
    id: number;
    name: string;
    slug: string;
// Menutup tipe SimpleAnime
};

// Props untuk komponen SearchBar
type SearchBarProps = {
    // Array dari SimpleAnime untuk dicari
    allAnime: SimpleAnime[];
// Menutup tipe SearchBarProps
};

// Komponen SearchBar untuk mencari anime
export default function SearchBar({ allAnime }: SearchBarProps) {
    // State untuk status popover terbuka/tertutup
    const [open, setOpen] = useState(false);
    // State untuk nilai input pencarian
    const [inputValue, setInputValue] = useState("");
    // Hook router untuk navigasi
    const router = useRouter();
    // Ref untuk input element agar bisa di-blur
    const inputRef = useRef<HTMLInputElement>(null);

    // Memfilter anime berdasarkan input value
    const filteredAnime = inputValue
        ? allAnime.filter((anime) =>
            // Case-insensitive filtering
            anime.name.toLowerCase().includes(inputValue.toLowerCase())
        // Menutup filter
        )
        // Jika input kosong, kembalikan array kosong
        : [];

    // Handler saat anime dipilih dari list
    const handleSelect = (slug: string) => {
        // Navigasi ke halaman detail anime
        router.push(`/anime/${slug}`);
        // Tutup popover
        setOpen(false);
        // Reset input value
        setInputValue("");
        // Blur input element (hilangkan fokus)
        inputRef.current?.blur();
    // Menutup fungsi handleSelect
    };

    // Render komponen
    return (
        // Komponen Popover untuk menampilkan hasil pencarian
        <Popover open={open} onOpenChange={setOpen}>
            {/* Trigger Button yang berfungsi sebagai search bar palsu */}
            <PopoverTrigger asChild className="w-full">
                <Button
                    variant="outline"
                    role="combobox"
                    aria-expanded={open}
                    // Styling tombol search
                    className="w-full max-w-sm justify-start bg-[#2a2a2a] border border-neutral-700 rounded-full h-10 text-muted-foreground hover:text-foreground hover:bg-[#3a3a3a]"
                    // Buka popover saat diklik
                    onClick={() => setOpen(true)}
                >
                    {/* Ikon search */}
                    <Search className="mr-2 h-4 w-4 shrink-0 opacity-50" />
                    {/* Placeholder atau nilai input */}
                    <span className="truncate">{inputValue || "Search anime..."}</span>
                </Button>
            </PopoverTrigger>
            
            {/* Konten Popover berisi input dan hasil pencarian */}
            <PopoverContent 
                className="w-[var(--radix-popover-trigger-width)] p-0 bg-[#2a2a2a] border-neutral-700" 
                align="start"
            >
                {/* Komponen Command untuk fungsionalitas pencarian */}
                <Command shouldFilter={false}>
                    {/* Input pencarian sebenarnya */}
                    <CommandInput
                        ref={inputRef}
                        placeholder="Search anime..."
                        value={inputValue}
                        onValueChange={setInputValue}
                    />
                    {/* List hasil pencarian */}
                    <CommandList>
                        {/* Empty State jika tidak ada hasil */}
                        {inputValue && filteredAnime.length === 0 && (
                            <CommandEmpty className="py-6 text-center text-sm text-muted-foreground">No anime found.</CommandEmpty>
                        // Menutup blok empty state
                        )}

                        {/* List hasil pencarian jika ada */}
                        {inputValue && filteredAnime.length > 0 && (
                            <CommandGroup>
                                {/* Mapping hasil pencarian, batasi 10 item */}
                                {filteredAnime.slice(0, 10).map((anime) => (
                                    <CommandItem
                                        key={anime.id}
                                        value={anime.name}
                                        onSelect={() => handleSelect(anime.slug)}
                                        className="cursor-pointer h-auto whitespace-normal break-all py-2 items-start"
                                    >
                                        {anime.name}
                                    </CommandItem>
                                ))}
                            </CommandGroup>
                        // Menutup blok hasil
                        )}

                        {/* Opsi View All jika ada input */}
                        {inputValue && (
                            <CommandItem
                                key="view-all"
                                // Navigasi ke halaman pencarian lengkap
                                onSelect={() => {
                                    router.push(`/search?q=${encodeURIComponent(inputValue)}`);
                                    setOpen(false);
                                }}
                                className="cursor-pointer text-sm text-secondary justify-center h-auto whitespace-normal break-all py-3 text-center border-t border-neutral-800 mt-1"
                            >
                                View all results for &quot;{inputValue}&quot;
                            </CommandItem>
                        // Menutup blok View All
                        )}
                    {/* Menutup CommandList */}
                    </CommandList>
                {/* Menutup Command */}
                </Command>
            {/* Menutup PopoverContent */}
            </PopoverContent>
        {/* Menutup Popover */}
        </Popover>
    // Menutup return
    );
// Menutup fungsi SearchBar
}
