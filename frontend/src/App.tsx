import { useState, type FormEvent } from "react";
import { searchBooks } from "./api";
import type { Book } from "./types";
import { BookPile } from "./BookPile";

function App() {
  const [query, setQuery] = useState("");
  const [books, setBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searchCount, setSearchCount] = useState(0); // a new key replays the drop animation

  async function handleSearch(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const data = await searchBooks(query);
      setBooks(data.results);
      setSearchCount((c) => c + 1);

    } catch {
      setError("Couldn't reach NextRead. Is the API running?");
    } finally {
      setLoading(false);
    }
  }
  return (
    <main style={{ padding: 32, fontFamily: "sans-serif" }}>
      <h1>NextRead</h1>
      <form onSubmit={handleSearch}>
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="a heist with a crew of misfits set in a dark fantasy city"
          style={{ width: 480, padding: 8 }}
        />
        <button type="submit">Find books</button>
      </form>

      {loading && <p>Searching…</p>}
      {error && <p style={{ color: "crimson" }}>{error}</p>}

      <BookPile key={searchCount} books={books} onSelect={(book) => console.log(book.title)} />
    </main>
  );
}

export default App;