// Types for NextRead's API responses (GET /search).
// These must match the JSON from src/api.py exactly: TypeScript doesn't check API data at runtime.

export interface Aspect {
  text: string;
  matched: boolean;
}

export interface Book {
  book_id: number;
  title: string;
  author: string;
  cover: string;
  description: string;
  score: number;
  stars: number;
  genres: string[];
  quote: string | null;
  aspects: Aspect[];
}

export type FictionFilter = "fiction" | "nonfiction" | "any";
export type AudienceFilter = "any" | "ya" | "adult";

export interface SearchResponse {
  query: string;
  fiction: FictionFilter;
  audience: AudienceFilter;
  results: Book[];
}