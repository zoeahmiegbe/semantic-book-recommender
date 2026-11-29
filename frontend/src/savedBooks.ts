// The "Want to read" list, kept in the browser's localStorage so it survives refreshes.
// localStorage only stores strings, so the list is saved as JSON text.
import type { Book } from "./types";

export type SavedBook = Pick<Book, "book_id" | "title" | "author" | "cover">;

const KEY = "nextread:want-to-read";

export function loadSaved(): SavedBook[] {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return []; // storage blocked or the saved text is broken: start with an empty list
  }
}

export function storeSaved(list: SavedBook[]) {
  try {
    localStorage.setItem(KEY, JSON.stringify(list));
  } catch {
    // storage full or blocked (some private browsing modes): the list just won't persist
  }
}
