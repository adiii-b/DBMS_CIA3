export interface Movie {
    id: number;
    title: string;
    description: string;
    rating: number; // 1-10
    duration: string; // e.g. "2h 15m"
    genre: string[];
    posterUrl: string;
    backdropUrl: string;
    cast: string[];
    releaseDate: string;
    language: string;
}
