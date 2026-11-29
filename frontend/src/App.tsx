import { useEffect, useState, type FormEvent } from "react";
import { searchBooks } from "./api";
import type { AudienceFilter, Book, FictionFilter } from "./types";
import { BookPile } from "./BookPile";
import { BookCard } from "./BookCard";
import { ReadingList } from "./ReadingList";
import { loadSaved, storeSaved, type SavedBook } from "./savedBooks";
import { Logo } from "./Logo";
import { SearchCard } from "./SearchCard";

// Shown on the empty shelf. Clicking one runs it as a search. Customize: swap in your own.
const EXAMPLES = [
  "a heist with a crew of misfits set in a dark fantasy city",
  "a slow burn romance between rivals",
  "a psychological thriller with an unreliable narrator",
];

const PAPER = "#f4ead8";
const BORDEAUX = "#5e0b15";
const INK = "#2b1d10";
const HEADER_BG = "#5e0b15"; // Customize: the header band color (try the walnut "#3b2413" or Ink Navy "#1F2A44")

function App() {
  const [query, setQuery] = useState("");
  const [books, setBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searchCount, setSearchCount] = useState(0); // a new key replays the drop animation
  const [selected, setSelected] = useState<Book | null>(null); // the book whose card is open
  const [saved, setSaved] = useState<SavedBook[]>(loadSaved); // "Want to read", loaded once from the browser
  const [showList, setShowList] = useState(false);
  const [fiction, setFiction] = useState<FictionFilter>("fiction");
  const [audience, setAudience] = useState<AudienceFilter>("any");
  const [lastQuery, setLastQuery] = useState(""); // what the current pile was searched with
  const [slow, setSlow] = useState(false); // true if a search takes long (the API is waking up)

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

  async function runSearch(q: string, f: FictionFilter = fiction, a: AudienceFilter = audience) {
    setLoading(true);
    setError(null);
    const slowTimer = setTimeout(() => setSlow(true), 4000);
    try {
      const data = await searchBooks(q, f, a);
      setBooks(data.results);
      setLastQuery(q);
      setSearchCount((c) => c + 1);
    } catch {
      setError("Couldn't reach NextRead. Is the API running?");
    } finally {
      clearTimeout(slowTimer);
      setSlow(false);
      setLoading(false);
    }
  }

  function handleSearch(e: FormEvent) {
    e.preventDefault();
    if (query.trim().length >= 3) runSearch(query);
  }

  // Changing a filter re-runs the last search, so the pile updates right away
  function changeFiction(f: FictionFilter) {
    setFiction(f);
    if (lastQuery) runSearch(lastQuery, f, audience);
  }

  function changeAudience(a: AudienceFilter) {
    setAudience(a);
    if (lastQuery) runSearch(lastQuery, fiction, a);
  }

  function tryExample(example: string) {
    setQuery(example);
    runSearch(example);
  }

  return (
    <main style={{ minHeight: "100svh", display: "flex", flexDirection: "column" }}>
      {/* Header band. The bookplate hangs slightly below its bottom edge. */}
      <header
        style={{
          background: HEADER_BG, padding: "12px 32px", height: 64, boxSizing: "border-box",
          display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 16,
          boxShadow: "0 4px 14px rgba(30,10,4,0.4)", position: "relative", zIndex: 2,
        }}
      >
        <Logo />
        <button
          onClick={() => setShowList(!showList)}
          aria-expanded={showList}
          style={{
            alignSelf: "center", fontFamily: "'EB Garamond', serif", fontSize: 18, color: BORDEAUX, background: PAPER,
            border: "none", borderRadius: 999, padding: "8px 16px", minHeight: 44, cursor: "pointer",
            display: "flex", alignItems: "center", gap: 10,
          }}
        >
          Want to read
          <span style={{ background: BORDEAUX, color: PAPER, borderRadius: 999, minWidth: 24, padding: "0 7px", fontSize: 15, lineHeight: "24px" }}>
            {saved.length}
          </span>
        </button>
      </header>

      <div style={{ flex: 1, display: "flex", flexDirection: "column", padding: "72px 32px 40px" }}>
      <SearchCard
        query={query}
        onQueryChange={setQuery}
        onSubmit={handleSearch}
        loading={loading}
        fiction={fiction}
        audience={audience}
        onFictionChange={changeFiction}
        onAudienceChange={changeAudience}
      />

      {slow && (
        <p role="status" style={{ margin: "14px auto 0", background: PAPER, color: INK, padding: "6px 14px", borderRadius: 8, fontStyle: "italic" }}>
          Waking up the library… the first search can take about 30 seconds.
        </p>
      )}

      {error && (
        <p role="alert" style={{ margin: "14px auto 0", background: PAPER, color: "#8a3a30", padding: "6px 14px", borderRadius: 8 }}>
          {error}
        </p>
      )}

      {/* The pile area grows to fill the page, so the shelf always sits near the bottom */}
      <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "flex-end", marginTop: 32 }}>
        <BookPile
          key={searchCount}
          books={books}
          onSelect={setSelected}
          placeholder={
            <div style={{ textAlign: "center", marginBottom: 28, maxWidth: 560 }}>
              <p style={{ fontFamily: "'Cormorant Garamond', serif", fontStyle: "italic", fontSize: 28, color: INK, margin: "0 0 14px" }}>
                Your next read lands here.
              </p>
              <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 8 }}>
                {EXAMPLES.map((ex) => (
                  <button
                    key={ex}
                    onClick={() => tryExample(ex)}
                    style={{
                      fontFamily: "'EB Garamond', serif", fontSize: 16, color: INK, cursor: "pointer",
                      background: "rgba(244,234,216,0.75)", border: "1px solid rgba(43,29,16,0.2)",
                      borderRadius: 999, padding: "8px 14px", minHeight: 40,
                    }}
                  >
                    {ex}
                  </button>
                ))}
              </div>
            </div>
          }
        />
      </div>

      </div>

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