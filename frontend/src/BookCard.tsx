import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import type { Book } from "./types";
import { Paper } from "./Paper";

const EB = { fontFamily: "'EB Garamond', serif" }; // body text font
const LONG_DESCRIPTION = 320; // characters; longer descriptions start collapsed with "Read more"

interface BookCardProps {
  book: Book;
  isSaved: boolean;
  onToggleSave: () => void;
  onClose: () => void;
}

// The pop-up for one book: dims the page, shows the card on crumpled paper,
// and closes on the x button, a click outside the card, or the Escape key.
export function BookCard({ book, isSaved, onToggleSave, onClose }: BookCardProps) {
  const [expanded, setExpanded] = useState(false); // is the full description showing?
  const isLong = book.description.length > LONG_DESCRIPTION;

  // Listen for Escape while the card is open. The returned function removes the listener
  // when the card closes, so old listeners don't pile up.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <motion.div
      onClick={onClose}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      style={{
        position: "fixed", inset: 0, background: "rgba(42,24,8,0.55)", zIndex: 10,
        display: "flex", alignItems: "center", justifyContent: "center", padding: 24,
      }}
    >
      {/* stopPropagation: a click inside the card shouldn't count as a click outside */}
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-label={book.title}
        onClick={(e) => e.stopPropagation()}
        initial={{ scale: 0.92, rotate: -4, opacity: 0 }}
        animate={{ scale: 1, rotate: -1.2, opacity: 1 }}
        transition={{ type: "spring", stiffness: 260, damping: 22 }}
        style={{ width: "100%", maxWidth: 720 }}
      >
        <Paper seed={book.book_id}>
          <button
            onClick={onClose}
            aria-label="Close"
            style={{
              position: "absolute", top: 10, right: 12, width: 44, height: 44, border: "none",
              background: "transparent", color: "#2b1d10", fontSize: 26, cursor: "pointer",
            }}
          >
            ×
          </button>

          {/* maxHeight + overflow: a fully expanded description scrolls inside the card instead of off the screen */}
          <div style={{ padding: 32, display: "flex", flexWrap: "wrap", gap: 28, color: "#2b1d10", maxHeight: "85vh", overflowY: "auto", boxSizing: "border-box" }}>

            {/* Left column: the cover, with the Want to read button underneath */}
            <div style={{ flex: "0 0 170px", display: "flex", flexDirection: "column", gap: 16 }}>
              <img
                src={book.cover}
                alt={`Cover of ${book.title}`}
                style={{
                  width: 170, height: 256, objectFit: "cover", borderRadius: "4px 8px 8px 4px",
                  boxShadow: "4px 6px 14px rgba(40,22,8,0.35)",
                }}
              />
              <button
                onClick={onToggleSave}
                aria-pressed={isSaved}
                style={{
                  ...EB, width: "100%", minHeight: 44, borderRadius: 10, fontSize: 17, cursor: "pointer",
                  background: isSaved ? "transparent" : "#5e0b15",
                  color: isSaved ? "#5e0b15" : "#f4ead8",
                  border: "1.5px solid #5e0b15",
                }}
              >
                {isSaved ? "On your list ✓" : "Want to read"}
              </button>
            </div>

            {/* Right column: title, author, rating, description, and what matched */}
            <div style={{ flex: "1 1 300px", minWidth: 0, display: "flex", flexDirection: "column", gap: 12 }}>
              <div style={{ paddingRight: 32 }}>
                <h2 style={{ margin: 0, fontFamily: "'Cormorant Garamond', serif", fontWeight: 600, fontSize: 36, lineHeight: 1.05 }}>
                  {book.title}
                </h2>
                <p style={{ margin: "6px 0 0", fontFamily: "'IM Fell English SC', serif", fontSize: 19, color: "#6b5440" }}>
                  {book.author}
                </p>
              </div>

              <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
                <span aria-label={`${book.stars} out of 5 match`} style={{ color: "#90323d", fontSize: 20, letterSpacing: 2 }}>
                  {"★".repeat(book.stars) + "☆".repeat(5 - book.stars)}
                </span>
                {book.genres.length > 0 && (
                  <span style={{ ...EB, fontSize: 14, padding: "2px 10px", borderRadius: 999, background: "#ead9bd", color: "#5a3a1c" }}>
                    {book.genres.join(" · ")}
                  </span>
                )}
              </div>

              {/* Collapsed: at most 5 lines ending in "…". Expanded: the whole description. */}
              <div>
                <p
                  style={{
                    ...EB, margin: 0, fontSize: 17, lineHeight: 1.6,
                    ...(expanded ? {} : { display: "-webkit-box", WebkitLineClamp: 5, WebkitBoxOrient: "vertical", overflow: "hidden" }),
                  }}
                >
                  {book.description}
                </p>
                {isLong && (
                  <button
                    onClick={() => setExpanded(!expanded)}
                    aria-expanded={expanded}
                    style={{
                      ...EB, marginTop: 4, padding: "6px 0", border: "none", background: "transparent",
                      color: "#90323d", fontSize: 16, fontStyle: "italic", textDecoration: "underline", cursor: "pointer",
                    }}
                  >
                    {expanded ? "Show less" : "Read more"}
                  </button>
                )}
              </div>

              {/* One chip per part of the search: green if this book covers it, red if not */}
              <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                {book.aspects.map((a) => (
                  <span
                    key={a.text}
                    style={{
                      ...EB, fontSize: 15, padding: "3px 11px", borderRadius: 999,
                      background: a.matched ? "#dfe9d6" : "#f3e1dc",
                      color: a.matched ? "#2c5a2e" : "#8a3a30",
                    }}
                  >
                    {a.matched ? "✓" : "✗"} {a.text}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </Paper>
      </motion.div>
    </motion.div>
  );
}
