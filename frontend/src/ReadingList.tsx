import type { SavedBook } from "./savedBooks";

interface ReadingListProps {
  books: SavedBook[];
  onRemove: (bookId: number) => void;
  onClose: () => void;
}

const EB = { fontFamily: "'EB Garamond', serif" };

// The "Want to read" panel: every saved book with its cover, and a way to remove it.
export function ReadingList({ books, onRemove, onClose }: ReadingListProps) {
  return (
    <aside
      aria-label="Want to read"
      style={{
        position: "fixed", top: 80, right: 24, width: 320, maxWidth: "calc(100vw - 48px)", maxHeight: "70vh",
        overflowY: "auto", background: "#f4ead8", borderRadius: 10, padding: 18, boxSizing: "border-box",
        boxShadow: "0 16px 40px rgba(40,22,8,0.4)", zIndex: 5, color: "#2b1d10",
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
        <h2 style={{ margin: 0, fontFamily: "'Cormorant Garamond', serif", fontWeight: 600, fontSize: 24 }}>Want to read</h2>
        <button onClick={onClose} aria-label="Close list" style={{ width: 40, height: 40, border: "none", background: "transparent", fontSize: 22, cursor: "pointer", color: "#2b1d10" }}>
          ×
        </button>
      </div>

      {books.length === 0 ? (
        <p style={{ ...EB, margin: 0, fontSize: 16, color: "#6b5440" }}>
          Open a book from the pile and add it here.
        </p>
      ) : (
        books.map((b) => (
          <div key={b.book_id} style={{ display: "flex", alignItems: "center", gap: 12, padding: "10px 0", borderTop: "1px solid rgba(58,36,18,0.12)" }}>
            <img src={b.cover} alt="" style={{ width: 40, height: 60, objectFit: "cover", borderRadius: 3, flexShrink: 0 }} />
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontFamily: "'Cormorant Garamond', serif", fontWeight: 600, fontSize: 18, lineHeight: 1.1 }}>{b.title}</div>
              <div style={{ fontFamily: "'IM Fell English SC', serif", fontSize: 14, color: "#6b5440" }}>{b.author}</div>
            </div>
            <button
              onClick={() => onRemove(b.book_id)}
              aria-label={`Remove ${b.title}`}
              style={{ width: 36, height: 36, border: "none", background: "transparent", color: "#90323d", fontSize: 18, cursor: "pointer", flexShrink: 0 }}
            >
              ×
            </button>
          </div>
        ))
      )}
    </aside>
  );
}
