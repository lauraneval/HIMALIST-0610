"use client";

import { Search } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useRef } from "react";

import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Button } from "./ui/button";

type SimpleAnime = {
    id: number;
    name: string;
    slug: string;
};

type SearchBarProps = {
    allAnime: SimpleAnime[];
};

export default function SearchBar({ allAnime }: SearchBarProps) {
    const [open, setOpen] = useState(false);
    const [inputValue, setInputValue] = useState("");
    const router = useRouter();
    const inputRef = useRef<HTMLInputElement>(null);

    const filteredAnime = inputValue
        ? allAnime.filter((anime) =>
            anime.name.toLowerCase().includes(inputValue.toLowerCase())
        )
        : [];

    const handleSelect = (slug: string) => {
        router.push(`/anime/${slug}`);
        setOpen(false);
        setInputValue("");
        inputRef.current?.blur();
    };

    return (
        <Popover open={open} onOpenChange={setOpen}>
            {/* Trigger Button */}
            <PopoverTrigger asChild className="w-full">
                <Button
                    variant="outline"
                    role="combobox"
                    aria-expanded={open}
                    className="w-full max-w-sm justify-start bg-[#2a2a2a] border border-neutral-700 rounded-full h-10 text-muted-foreground hover:text-foreground hover:bg-[#3a3a3a]"
                    onClick={() => setOpen(true)}
                >
                    <Search className="mr-2 h-4 w-4 shrink-0 opacity-50" />
                    <span className="truncate">{inputValue || "Search anime..."}</span>
                </Button>
            </PopoverTrigger>
            
            {/* Popover Content */}
            <PopoverContent 
                className="w-[var(--radix-popover-trigger-width)] p-0 bg-[#2a2a2a] border-neutral-700" 
                align="start"
            >
                <Command shouldFilter={false}>
                    <CommandInput
                        ref={inputRef}
                        placeholder="Search anime..."
                        value={inputValue}
                        onValueChange={setInputValue}
                    />
                    <CommandList>
                        {/* Empty State */}
                        {inputValue && filteredAnime.length === 0 && (
                            <CommandEmpty className="py-6 text-center text-sm text-muted-foreground">No anime found.</CommandEmpty>
                        )}

                        {/* Results List */}
                        {inputValue && filteredAnime.length > 0 && (
                            <CommandGroup>
                                {filteredAnime.slice(0, 10).map((anime) => (
                                    <CommandItem
                                        key={anime.id}
                                        value={anime.name}
                                        onSelect={() => handleSelect(anime.slug)}
                                        // PERBAIKAN 1: Ganti 'break-words' menjadi 'break-all'
                                        // break-all: Memaksa pemotongan kata di mana saja, bahkan di tengah karakter
                                        className="cursor-pointer h-auto whitespace-normal break-all py-2 items-start"
                                    >
                                        {anime.name}
                                    </CommandItem>
                                ))}
                            </CommandGroup>
                        )}

                        {/* View All Option */}
                        {inputValue && (
                            <CommandItem
                                key="view-all"
                                onSelect={() => {
                                    router.push(`/search?q=${encodeURIComponent(inputValue)}`);
                                    setOpen(false);
                                }}
                                // PERBAIKAN 2: Ganti 'break-words' menjadi 'break-all' di sini juga
                                className="cursor-pointer text-sm text-secondary justify-center h-auto whitespace-normal break-all py-3 text-center border-t border-neutral-800 mt-1"
                            >
                                View all results for &quot;{inputValue}&quot;
                            </CommandItem>
                        )}
                    </CommandList>
                </Command>
            </PopoverContent>
        </Popover>
    );
}