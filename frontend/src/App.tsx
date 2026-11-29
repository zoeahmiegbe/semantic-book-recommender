import { useEffect, useState, type FormEvent } from "react";
import { searchBooks } from "./api";
import type { Book } from "./types";
import { BookPile } from "./BookPile";
import { BookCard } from "./BookCard";
import { ReadingList } from "./ReadingList";
import { loadSaved, storeSaved, type SavedBook } from "./savedBooks";

function App() {
  const [query, setQuery] = useState("");
  const [books, setBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searchCount, setSearchCount] = useState(0); // a new key replays the drop animation
  const [selected, setSelected] = useState<Book | null>(null); // the book whose card is open
  const [saved, setSaved] = useState<SavedBook[]>(loadSaved); // "Want to read", loaded once from the browser
  const [showList, setShowList] = useState(false);

  // Whenever the list changes, write it back to the browser
  useEffect(() => storeSaved(saved), [saved]);

  const isSaved = (book: Book) => saved.some((b) => b.book_id === book.book_id);

  function toggleSave(book: Book) {
    setSaved((list) =>
      list.some((b) => b.book_id === book.book_id)
        ? list.filter((b) => b.book_id !== book.book_id)
        : [...list, { book_id: book.book_id, title: book.title, author: book.author, cover: book.cover }],
    );
  }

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
      <header style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <h1>NextRead</h1>
        <button onClick={() => setShowList(!showList)} aria-expanded={showList}>
          Want to read · {saved.length}
        </button>
      </header>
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

      <BookPile key={searchCount} books={books} onSelect={setSelected} />

      {showList && (
        <ReadingList
          books={saved}
          onRemove={(id) => setSaved((list) => list.filter((b) => b.book_id !== id))}
          onClose={() => setShowList(false)}
        />
      )}

      {selected && (
        <BookCard
          book={selected}
          isSaved={isSaved(selected)}
          onToggleSave={() => toggleSave(selected)}
          onClose={() => setSelected(null)}
        />
      )}
    </main>
  );
}

export default App;