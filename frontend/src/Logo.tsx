// The logo as a bookplate: the label people glue inside the cover of a book they own.
// Customize: PLATE (label color), INK (text and border color).
const PLATE = "#f4ead8";
const INK = "#5e0b15";

export function Logo() {
  return (
    <h1
      style={{
        margin: 0, background: PLATE, textAlign: "center", padding: "6px 22px 9px",
        border: `1px solid ${INK}`,
        outline: `3px double ${INK}`, outlineOffset: 3, // the engraved double rule around the label
        boxShadow: "0 6px 14px rgba(30,10,4,0.35)",
      }}
    >
      <span style={{ display: "block", fontFamily: "'IM Fell English SC', serif", fontSize: 13, color: INK, letterSpacing: 2, fontWeight: 400 }}>
        by Zoe
      </span>
      <span style={{ display: "block", fontFamily: "'Cormorant Garamond', serif", fontStyle: "italic", fontWeight: 500, fontSize: 40, color: INK, lineHeight: 1 }}>
        NextRead
      </span>
    </h1>
  );
}
