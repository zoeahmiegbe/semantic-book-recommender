import type { Book } from "./types";

interface SpineProps {
  book: Book;
  onSelect: () => void;
  color: { bg: string; ink: string };
}



// One book in the pile: a clickable spine with the title on the left and the author on the right.
export function Spine({ book, color, onSelect }: SpineProps) {
  return (
    <button
      onClick={onSelect}
      style={{
        backgroundColor: color.bg,
        color: color.ink,
        width: 420,
        height: 54,
        padding: "0 14px",
        border: "none",
        borderRadius: 4,
        display: "flex",
        alignItems: "center",
        gap: 12,
        cursor: "pointer",
        boxShadow: "0 6px 10px rgba(40,22,8,0.35), inset 0 -3px 0 rgba(0,0,0,0.18), inset 0 2px 0 rgba(255,255,255,0.12)",
      }}
    >
      {/* minWidth: 0 lets the title shrink, so long titles end in "…" instead of pushing the author off */}
      <span
        style={{
          flex: 1,
          minWidth: 0,
          overflow: "hidden",
          textOverflow: "ellipsis",
          whiteSpace: "nowrap",
          textAlign: "left",
          fontWeight: 600,
        }}
      >
        {book.title}
      </span>
      <span style={{ flexShrink: 0, fontSize: 12, opacity: 0.85 }}>{book.author}</span>
    </button>
  );
}
