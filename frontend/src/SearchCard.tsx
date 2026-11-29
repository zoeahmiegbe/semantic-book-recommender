import type { FormEvent } from "react";
import type { AudienceFilter, FictionFilter } from "./types";

// The search bar as an old library catalog card: red header rule, faint blue ruled lines, a punched hole.
// Customize: CATALOG_SIZE, the tilt in `rotate`, and the colors below.
const CARD = "#f4ead8";
const RED = "#90323d";
const RULE = "#b9c7d6";
const BORDEAUX = "#5e0b15";
const CATALOG_SIZE = "14,461"; // the number of books NextRead searches
const FELL = { fontFamily: "'IM Fell English SC', serif", fontSize: 14, color: RED };

interface SearchCardProps {
  query: string;
  onQueryChange: (q: string) => void;
  onSubmit: (e: FormEvent) => void;
  loading: boolean;
  fiction: FictionFilter;
  audience: AudienceFilter;
  onFictionChange: (f: FictionFilter) => void;
  onAudienceChange: (a: AudienceFilter) => void;
}

// A small row of tabs. Only one option is on at a time; aria-pressed tells screen readers which.
function Tabs<T extends string>({ label, options, value, onChange }: {
  label: string;
  options: { value: T; text: string }[];
  value: T;
  onChange: (v: T) => void;
}) {
  return (
    <div role="group" aria-label={label} style={{ display: "flex", gap: 4 }}>
      {options.map((o) => {
        const on = o.value === value;
        return (
          <button
            key={o.value}
            type="button"
            aria-pressed={on}
            onClick={() => onChange(o.value)}
            style={{
              ...FELL, fontSize: 14, minHeight: 32, padding: "2px 10px", cursor: "pointer", borderRadius: 4,
              border: "none", background: on ? RED : "transparent", color: on ? CARD : RED,
            }}
          >
            {o.text}
          </button>
        );
      })}
    </div>
  );
}

export function SearchCard({ query, onQueryChange, onSubmit, loading, fiction, audience, onFictionChange, onAudienceChange }: SearchCardProps) {
  return (
    <form
      onSubmit={onSubmit}
      style={{
        position: "relative", width: 620, maxWidth: "100%", boxSizing: "border-box", margin: "0 auto",
        background: CARD, padding: "12px 24px 30px", rotate: "-0.6deg",
        boxShadow: "0 10px 24px rgba(40,22,8,0.35)",
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", borderBottom: `2px solid ${RED}`, paddingBottom: 4 }}>
        <span style={FELL}>subject</span>
        <span style={FELL}>no. {CATALOG_SIZE}</span>
      </div>

      <div style={{ display: "flex", alignItems: "flex-end", gap: 12, borderBottom: `1px solid ${RULE}`, padding: "12px 0 6px" }}>
        <input
          value={query}
          onChange={(e) => onQueryChange(e.target.value)}
          placeholder="describe what you're in the mood to read…"
          aria-label="Describe what you're in the mood to read"
          style={{
            flex: 1, minWidth: 0, fontFamily: "'EB Garamond', serif", fontStyle: "italic", fontSize: 20,
            color: "#2b1d10", background: "transparent", border: "none", padding: "6px 2px",
          }}
        />
        <button
          type="submit"
          disabled={loading}
          style={{
            fontFamily: "'EB Garamond', serif", fontSize: 17, color: CARD, background: BORDEAUX, border: "none",
            borderRadius: 6, padding: "0 16px", minHeight: 44, cursor: loading ? "wait" : "pointer", opacity: loading ? 0.75 : 1,
          }}
        >
          {loading ? "Searching…" : "Find books"}
        </button>
      </div>
      {/* Filters sit on the bottom line, either side of the punched hole, so the subject line stays clean */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8, borderBottom: `1px solid ${RULE}`, padding: "8px 0 6px" }}>
        <Tabs
          label="Fiction or nonfiction"
          value={fiction}
          onChange={onFictionChange}
          options={[{ value: "fiction", text: "fiction" }, { value: "nonfiction", text: "nonfiction" }, { value: "any", text: "both" }]}
        />
        <Tabs
          label="Audience"
          value={audience}
          onChange={onAudienceChange}
          options={[{ value: "any", text: "all ages" }, { value: "ya", text: "YA" }, { value: "adult", text: "adult" }]}
        />
      </div>

      {/* the punched hole the catalog drawer rod went through */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute", bottom: 8, left: "50%", width: 13, height: 13, marginLeft: -6.5, borderRadius: "50%",
          background: "rgba(70,40,18,0.55)", boxShadow: "inset 0 2px 3px rgba(0,0,0,0.45)",
        }}
      />
    </form>
  );
}
