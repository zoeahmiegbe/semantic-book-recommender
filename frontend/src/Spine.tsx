import type { ReactNode } from "react";
import type { Book } from "./types";
import { DARK_INK } from "./spineColor";

interface SpineProps {
  book: Book;
  onSelect: () => void;
  color: { bg: string; ink: string };
}

const GOLD = "#c9a45c";
const BORDEAUX = "#5e0b15";

// A faint leather grain, defined once for the whole pile (rendered by BookPile) and shared by every spine.
// Fine noise, turned gray and very transparent, multiplied onto the spine color.
export function LeatherFilter() {
  return (
    <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden="true">
      <filter id="leather" x="0" y="0" width="100%" height="100%">
        <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={4} result="noise" />
        <feColorMatrix in="noise" type="saturate" values="0" result="gray" />
        <feComponentTransfer in="gray" result="soft">
          <feFuncA type="table" tableValues="0 0.18" />
        </feComponentTransfer>
        <feComposite in="soft" in2="SourceGraphic" operator="in" result="grain" />
        <feBlend in="SourceGraphic" in2="grain" mode="multiply" />
      </filter>
    </svg>
  );
}

// The decoration at each end of a spine, picked by book_id so a book always looks the same:
// double foil lines, a single line, or a small round emblem.
function Bands({ style, tone }: { style: number; tone: string }): ReactNode {
  const line = <span style={{ width: 2, alignSelf: "stretch", margin: "9px 0", background: tone }} />;
  if (style === 0) return <>{line}<span style={{ width: 3 }} />{line}</>;
  if (style === 1) return line;
  return <span style={{ width: 14, height: 14, border: `1.5px solid ${tone}`, borderRadius: "50%", flexShrink: 0 }} />;
}

// One book in the pile: a bound, leather-grained spine with foil bands, the title, and the author.
export function Spine({ book, color, onSelect }: SpineProps) {
  const bandStyle = book.book_id % 3;
  const tone = color.ink === DARK_INK ? BORDEAUX : GOLD; // gold foil on dark spines, bordeaux on the light ones

  return (
    <button
      onClick={onSelect}
      aria-label={`${book.title} by ${book.author}`}
      style={{
        position: "relative",
        width: 420,
        height: 54,
        padding: 0,
        border: "none",
        borderRadius: 4,
        overflow: "hidden",
        cursor: "pointer",
        boxShadow: "0 6px 10px rgba(40,22,8,0.35)",
      }}
    >
      {/* Layer 1: the leather (color + grain). Layer 2: bevel highlights. Layer 3: the text on top. */}
      <span style={{ position: "absolute", inset: 0, background: color.bg, filter: "url(#leather)" }} />
      <span style={{ position: "absolute", inset: 0, boxShadow: "inset 0 -3px 0 rgba(0,0,0,0.2), inset 0 2px 0 rgba(255,255,255,0.12)" }} />
      <span
        style={{
          position: "relative", height: "100%", display: "flex", alignItems: "center",
          gap: 12, padding: "0 14px", color: color.ink, boxSizing: "border-box",
        }}
      >
        <Bands style={bandStyle} tone={tone} />
        {/* minWidth: 0 lets the title shrink, so long titles end in "…" instead of pushing the author off */}
        <span
          style={{
            flex: 1, minWidth: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap",
            textAlign: "left", fontFamily: "'Cormorant Garamond', serif", fontWeight: 600, fontSize: 19,
          }}
        >
          {book.title}
        </span>
        <span style={{ flexShrink: 0, fontFamily: "'IM Fell English SC', serif", fontSize: 13, opacity: 0.9 }}>
          {book.author}
        </span>
        <Bands style={bandStyle} tone={tone} />
      </span>
    </button>
  );
}
