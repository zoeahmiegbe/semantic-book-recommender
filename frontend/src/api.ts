// Calls the NextRead FastAPI backend.
import type { SearchResponse, FictionFilter, AudienceFilter } from "./types";

// Locally this is your uvicorn server. On Vercel, VITE_API_URL points at the deployed API.
const API_URL = import.meta.env.VITE_API_URL ?? "http://127.0.0.1:8000";

export async function searchBooks(
  query: string,
  fiction: FictionFilter = "fiction",
  audience: AudienceFilter = "any",
  k = 8,
): Promise<SearchResponse> {
  const params = new URLSearchParams({ q: query, fiction, audience, k: String(k) });
  const res = await fetch(`${API_URL}/search?${params}`);

  if (!res.ok) {
    throw new Error(`Search failed (${res.status})`);
  }
  return res.json();
}