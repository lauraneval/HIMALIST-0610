// Mengimpor hooks useEffect dan useState dari React
import { useEffect, useState } from "react";

// Hook useDebounce untuk menunda update value (biasanya untuk search input)
export function useDebounce<T>(value: T, delay: number): T {
    // State untuk menyimpan nilai yang sudah di-debounce
    const [debouncedValue, setDebouncedValue] = useState<T>(value);

    // Effect yang berjalan setiap kali value atau delay berubah
    useEffect(() => {
        // Set timeout untuk mengupdate debouncedValue setelah delay
        const handler = setTimeout(() => {
            setDebouncedValue(value);
        }, delay);

        // Cleanup function untuk membersihkan timeout jika value/delay berubah sebelum delay selesai
        return () => {
            clearTimeout(handler);
        };
    }, [value, delay]);

    // Mengembalikan nilai yang sudah di-debounce
    return debouncedValue;
}