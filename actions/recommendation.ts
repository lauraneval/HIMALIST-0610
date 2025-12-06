"use server";

import { createAdminClient } from "@/utils/auth";
import { AnimeScore, FetchedAnimeDetails, RecommendedAnime } from "@/lib/types";
import { validateUserId, extractErrorMessage } from "../lib/helpers";

/**
 * Generates diversified anime recommendations.
 * Filters candidates based on liked genres, limits sequels/related entries,
 * and limits the number of items per studio.
 *
 * @param userId - ID of the user requesting recommendations.
 * @param limit - Final number of recommendations desired (default 10).
 * @param candidateLimit - Max number of initial candidates to fetch and score (default 1000).
 * @param poolMultiplier - Fetch details for limit * poolMultiplier potential candidates (default 3).
 * @param studioLimit - Max number of recommendations per studio (default 2).
 * @returns Object with status and list of recommended anime details.
 */
export async function getAnimeRecommendations(
    userId: string,
    limit: number = 10,
    candidateLimit: number = 1000, // Limit candidates for performance
    poolMultiplier: number = 3, // Fetch more candidates initially
    studioLimit: number = 2
) {
    const userIdValidation = validateUserId(userId);
    if (!userIdValidation.valid) {
        return { status: "error", message: userIdValidation.error!, recommendations: [] };
    }

    const supabaseAdmin = await createAdminClient();

    let userGenreScores: { [key: number]: number } = {};
    let positiveGenreIds: number[] = [];

    try {
        // --- Step 1: Get User Profile & Positive Genres ---
        const { data: profileData, error: profileError } = await supabaseAdmin
            .from('user_genre_profile')
            .select('genre_scores')
            .eq('user_id', userId)
            .single();

        if (profileError && profileError.code !== 'PGRST116') throw profileError; // Throw if not 'not found'

        if (profileData?.genre_scores) {
            userGenreScores = profileData.genre_scores as { [key: number]: number };
            // Get IDs of genres with a score > 0
            positiveGenreIds = Object.entries(userGenreScores)
                // Only destructure the 'score', ignore the key (genreId)
                .filter(([, score]) => score > 0)
                // Only destructure the 'genreId', ignore the value (score)
                .map(([genreId]) => Number.parseInt(genreId, 10));
        }

        // Handle case where user has no profile or no positive scores yet (fallback needed)
        if (positiveGenreIds.length === 0) {
            console.warn(`No positive genres found for user ${userId}. Consider fallback (e.g., popular anime).`);
            // Implement fallback logic here - for now, return empty
            return { status: "warning", message: "No preferences found to generate recommendations.", recommendations: [] };
        }

        // --- Step 2: Get Watched Anime IDs ---
        const { data: watchedAnimeIdsData, error: historyError } = await supabaseAdmin
            .from('history')
            .select('anime_id')
            .eq('user_id', userId);

        if (historyError) throw historyError;
        const watchedAnimeIds = new Set(watchedAnimeIdsData?.map(h => h.anime_id) || []);

        // --- Step 3: Fetch Candidate Anime IDs (Filtered) ---
        // Fetch DISTINCT anime IDs that have at least one positive genre
        // AND are not in the watched list.
        const { data: candidateAnimeIdsData, error: candidateError } = await supabaseAdmin
            .from('anime_genres')
            .select('anime_id')
            .in('genre_id', positiveGenreIds) // Filter by positive genres
            .not('anime_id', 'in', `(${Array.from(watchedAnimeIds).join(',') || '0'})`) // Exclude watched anime
            // We need DISTINCT anime IDs, handle this efficiently.
            // Using a Supabase function or view might be better, but let's try this first.
            // Note: This might fetch duplicates if an anime has multiple positive genres. We'll handle that.
            .limit(candidateLimit * 5); // Fetch more initially due to potential duplicates & filtering

        if (candidateError) throw candidateError;

        // Get unique candidate IDs
        const uniqueCandidateIds = Array.from(new Set(candidateAnimeIdsData?.map(ag => ag.anime_id) || []));

        // Ensure we don't exceed the candidate limit after getting unique IDs
        const finalCandidateIds = uniqueCandidateIds.slice(0, candidateLimit);

        if (finalCandidateIds.length === 0) {
            return { status: "success", message: "No new anime found matching preferences", recommendations: [] };
        }


        // --- Step 4: Fetch Genres for Final Candidates ---
        const { data: candidatesWithGenres, error: genresError } = await supabaseAdmin
            .from('anime_genres')
            .select('anime_id, genre_id')
            .in('anime_id', finalCandidateIds);

        if (genresError) throw genresError;

        // Group genres by anime_id for easier scoring
        const candidateGenresMap = new Map<number, number[]>();
        candidatesWithGenres?.forEach(ag => {
            if (!candidateGenresMap.has(ag.anime_id)) {
                candidateGenresMap.set(ag.anime_id, []);
            }
            candidateGenresMap.get(ag.anime_id)?.push(ag.genre_id);
        });


        // --- Step 5: Score Candidates ---
        const animeScores: AnimeScore[] = [];
        finalCandidateIds.forEach(animeId => {
            let currentAnimeScore = 0;
            const genres = candidateGenresMap.get(animeId) || [];

            genres.forEach(genreId => {
                currentAnimeScore += userGenreScores[genreId] || 0;
            });

            // Only consider anime with a positive score
            if (currentAnimeScore > 0) {
                animeScores.push({ anime_id: animeId, score: currentAnimeScore });
            }
        });

        // --- Step 6: Sort & Get Top N IDs ---
        animeScores.sort((a, b) => b.score - a.score);
        const potentialTopIds = animeScores.slice(0, limit * poolMultiplier).map(item => item.anime_id); // Get more IDs than needed

        // --- Step 7: Fetch Details for Top N ---
        if (potentialTopIds.length === 0) {
            return { status: "success", message: "No specific recommendations found", recommendations: [] };
        }

        const { data: fetchedDetails, error: detailsError } = await supabaseAdmin
            .from('anime')
            .select('id, name, slug, image, studio ( name )') // Select needed details
            .in('id', potentialTopIds);

        if (detailsError) throw detailsError;

        const potentialRecsDetails = (fetchedDetails as unknown as FetchedAnimeDetails[]) || [];

        // --- Step 8: Filter Pool for Sequels and Studio Diversity ---
        const finalRecommendations: RecommendedAnime[] = [];
        const includedSeriesNames = new Set<string>(); // Track base names (simple check)
        const includedStudioCounts = new Map<number, number>(); // Track count per studio ID

        // Create a map for quick lookup based on original score order
        const detailsMap = new Map(potentialRecsDetails?.map(anime => [anime.id, anime]));

        // Iterate through IDs in SCORE ORDER
        for (const animeId of potentialTopIds) {
            if (finalRecommendations.length >= limit) {
                break; // Stop once we have enough recommendations
            }

            const anime = detailsMap.get(animeId);
            if (!anime) continue; // Skip if details weren't fetched for some reason

            // a) Simple Sequel Check (based on name)
            // Extract a base name (e.g., "InuYasha" from "InuYasha Movie 2")
            // This is basic and might need refinement based on your naming conventions
            // --- PERBAIKAN KEAMANAN (ReDoS Fix) ---
            // 1. Batasi panjang input sebelum regex (misal max 100 karakter)
            //    Ini mencegah regex memproses string yang sangat panjang
            const safeName = anime.name.slice(0, 100); 

            // 2. Gunakan Regex yang lebih sederhana dan aman
            //    Kita cari kata kunci pemisah sequel, lalu ambil bagian sebelumnya.
            //    Menghindari nested quantifiers yang kompleks.
            
            // Daftar kata kunci sequel/season
            const sequelKeywords = ["Movie", "Season", "Part", "OVA", "Special", "II", "III", "IV", "V"];
            let baseName = safeName;

            // Cek apakah judul mengandung kata kunci sequel
            // Kita gunakan split sederhana alih-alih regex kompleks untuk ekstraksi utama
            for (const keyword of sequelKeywords) {
                // Case-insensitive check
                const index = baseName.toLowerCase().indexOf(` ${keyword.toLowerCase()}`);
                if (index !== -1) {
                    baseName = baseName.substring(0, index);
                    break; // Ambil potongan pertama saja
                }
            }
            
            // Fallback: Cek angka di akhir (misal "Naruto 2")
            // Regex ini aman karena linear (tidak ada nested loop/backtracking parah)
            const numberMatch = baseName.match(/^(.*?)\s+\d+$/);
            if (numberMatch) {
                baseName = numberMatch[1];
            }

            baseName = baseName.trim().toLowerCase();
            // --- AKHIR PERBAIKAN ---
            if (includedSeriesNames.has(baseName.toLowerCase())) {
                continue; // Skip if base name already included
            }

            // b) Studio Limit Check
            const studioId = anime.studio?.id;
            if (studioId) {
                const currentStudioCount = includedStudioCounts.get(studioId) || 0;
                if (currentStudioCount >= studioLimit) {
                    continue; // Skip if studio limit reached
                }
            }

            // If not skipped, add to final list and update trackers
            // Map to RecommendedAnime type
            finalRecommendations.push({
                id: anime.id,
                name: anime.name,
                slug: anime.slug,
                image: anime.image,
                studio: anime.studio ? { name: anime.studio.name } : null
            });
            includedSeriesNames.add(baseName.toLowerCase());
            if (studioId) {
                includedStudioCounts.set(studioId, (includedStudioCounts.get(studioId) || 0) + 1);
            }
        }

        return { status: "success", message: "Recommendations generated", recommendations: finalRecommendations };

    } catch (error: unknown) {
        console.error(`Error generating recommendations for user ${userId}:`, error);
        return { 
            status: "error", 
            message: extractErrorMessage(error, "Failed to generate recommendations due to an unknown error"), 
            recommendations: [] 
        };
    }
}