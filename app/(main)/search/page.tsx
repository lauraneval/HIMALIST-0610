// Mengimpor createClient untuk server side
import { createClient } from '@/utils/supabase/server';
// Mengimpor Link dan Image dari Next.js
import Link from 'next/link';
import Image from 'next/image';
// Mengimpor tipe data
import { AnimeWithDetails, SearchPageProps } from '@/lib/types';

// Halaman Search (Server Component)
export default async function SearchPage({ searchParams }: SearchPageProps) {
    // Mengambil query dari parameter URL
    const query = typeof searchParams.q === 'string' ? searchParams.q.trim() : '';

    // Inisialisasi hasil pencarian
    let searchResults: AnimeWithDetails[] = [];
    // Variable error
    let fetchError: string | null = null;

    // Jika query tidak kosong
    if (query) {
        // Buat client supabase
        const supabase = await createClient();
        // Query ke database
        const { data, error } = await supabase
            .from('anime')
            .select(`
                *,
                studio ( name ),
                genre ( id, name )
            `)
            // Case-insensitive search pada kolom name
            .ilike('name', `%${query}%`)
            // Urutkan berdasarkan nama
            .order('name')
            // Batasi 20 hasil
            .limit(20);

        // Handle error
        if (error) {
            console.error("Search fetch error:", error);
            fetchError = "Sorry, couldn't fetch search results.";
        } else {
            // Type assertion untuk mengatasi isu type inference Supabase
            searchResults = (data as unknown as AnimeWithDetails[]) || [];
        }
    }

    // Render halaman
    return (
        // Container Responsif: Padding px-4 di mobile, md:px-8 di desktop
        <div className="w-full max-w-[1400px] mx-auto py-8 px-4 md:px-8 text-foreground">
            
            {/* Judul Halaman */}
            <h1 className="text-2xl md:text-3xl font-bold mb-6 text-center md:text-left">
                Search Results {query ? `for "${query}"` : ''}
            </h1>

            {/* Pesan jika query kosong */}
            {!query && (
                <p className="text-muted-foreground text-center py-10">Please enter a search term in the navigation bar.</p>
            )}

            {/* Pesan error */}
            {fetchError && (
                <p className="text-destructive text-center py-10">{fetchError}</p>
            )}

            {/* Hasil Pencarian */}
            {query && !fetchError && (
                <>
                    {/* State Kosong */}
                    {searchResults.length === 0 ? (
                        <p className="text-muted-foreground text-center py-10">No anime found matching your search.</p>
                    ) : (
                        // GRID RESPONSIF:
                        // grid-cols-2: Default (Mobile) - 2 kolom agar lebih banyak konten terlihat
                        // sm:grid-cols-3: Tablet Kecil
                        // md:grid-cols-4: Tablet/Laptop
                        // lg:grid-cols-5: Desktop Besar
                        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                            {/* Mapping hasil pencarian */}
                            {searchResults.map((anime) => (
                                <Link 
                                    key={anime.id} 
                                    href={`/anime/${anime.slug || anime.id}`} 
                                    className="group flex flex-col bg-[#2a2a2a] border border-neutral-700 rounded-lg overflow-hidden hover:border-secondary transition-all duration-200 shadow-md"
                                >
                                    {/* Wrapper Gambar */}
                                    <div className="relative aspect-[2/3] w-full overflow-hidden">
                                        <Image
                                            src={anime.image || '/placeholder.png'}
                                            alt={anime.name}
                                            fill
                                            sizes="(max-width: 640px) 50vw, (max-width: 768px) 33vw, (max-width: 1024px) 25vw, 20vw"
                                            className="object-cover transition-transform duration-300 group-hover:scale-105"
                                        />
                                        {/* Overlay saat hover */}
                                        <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                                    </div>
                                    
                                    {/* Konten Card */}
                                    <div className="p-3 flex flex-col flex-grow">
                                        <h3 className="font-semibold text-sm md:text-base line-clamp-2 mb-1 group-hover:text-secondary leading-tight">
                                            {anime.name}
                                        </h3>
                                        
                                        <p className="text-xs text-muted-foreground truncate mb-2">
                                            {anime.studio?.name || 'Unknown Studio'}
                                        </p>
                                        
                                        {/* Genre Chips (Tampil rapi di bawah) */}
                                        <div className="flex flex-wrap gap-1 mt-auto">
                                            {anime.genre.slice(0, 2).map(g => (
                                                <span 
                                                    key={g.id} 
                                                    className="text-[10px] bg-neutral-700 text-neutral-300 px-1.5 py-0.5 rounded-sm border border-neutral-600"
                                                >
                                                    {g.name}
                                                </span>
                                            ))}
                                            {/* Indikator genre lebih banyak */}
                                            {anime.genre.length > 2 && (
                                                <span className="text-[10px] text-muted-foreground">+{anime.genre.length - 2}</span>
                                            )}
                                        </div>
                                    </div>
                                </Link>
                            ))}
                        </div>
                    )}
                </>
            )}
        </div>
    );
}