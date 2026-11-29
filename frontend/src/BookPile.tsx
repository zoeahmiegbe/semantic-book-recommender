import { motion } from "framer-motion";
import type { Book } from "./types";
import { PALETTE } from "./spineColor";
import { Spine, LeatherFilter } from "./Spine";

interface BookPileProps {
  books: Book[];
  onSelect: (book: Book) => void;
}

// Timing for the drop. Each book falls for FALL seconds and touches down LAND_AT of the way in;
// the next book starts STAGGER seconds later, so you can watch each one land.
const FALL = 1.1;
const LAND_AT = 0.62;
const STAGGER = 0.45;
const landsAt = (i: number) => i * STAGGER + FALL * LAND_AT;

// Keyframes that make a book dip slightly each time a book lands on top of it ("fake physics").
function impactDips(i: number, n: number) {
  const total = landsAt(n - 1) + 0.3;
  const y = [0];
  const times = [0];
  for (let j = i + 1; j < n; j++) {
    const t = landsAt(j);
    y.push(0, 2.5, 0);
    times.push((t - 0.001) / total, (t + 0.07) / total, (t + 0.22) / total);
  }
  return { y, times, total };
}

// Books stacked in a slightly messy pile. The best match is drawn last so it sits on top.
export function BookPile({ books, onSelect }: BookPileProps) {
  const bottomToTop = [...books].reverse();
  const n = bottomToTop.length;

  // Stable colors: start from book_id, but step to the next color if it matches the book below
  let prev = -1;
  const colors = bottomToTop.map((book) => {
    let i = book.book_id % PALETTE.length;
    if (i === prev) i = (i + 1) % PALETTE.length;
    prev = i;
    return PALETTE[i];
  });

  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", marginTop: 40 }}>
      <LeatherFilter />
      <div style={{ display: "flex", flexDirection: "column-reverse", alignItems: "center", gap: 3 }}>
        {bottomToTop.map((book, i) => {
          const tilt = ((book.book_id % 7) - 3) * 0.6; // final tilt, -1.8° to +1.8°
          const shift = ((book.book_id % 5) - 2) * 14; // final sideways offset, -28px to +28px
          const drift = i % 2 === 0 ? 24 : -24; // arrives slightly off-center, then slides into place
          const dips = impactDips(i, n);
          return (
            // Outer layer: the fall. Eases in like gravity, bounces once, wobbles, settles.
            <motion.div
              key={book.book_id}
              initial={{ y: -700, opacity: 0, rotate: tilt * 5, x: shift + drift }}
              animate={{
                y: [-700, 0, -8, 0],
                opacity: [0, 1, 1, 1],
                rotate: [tilt * 5, tilt * 2, tilt - 0.8, tilt],
                x: [shift + drift, shift + drift * 0.3, shift - drift * 0.08, shift],
              }}
              transition={{
                duration: FALL,
                times: [0, LAND_AT, 0.8, 1],
                ease: ["easeIn", "easeOut", "easeIn"],
                delay: i * STAGGER,
              }}
            >
              {/* Inner layer: the small dips when books land on this one */}
              <motion.div animate={{ y: dips.y }} transition={{ duration: dips.total, times: dips.times }}>
                <Spine book={book} color={colors[i]} onSelect={() => onSelect(book)} />
              </motion.div>
            </motion.div>
          );
        })}
      </div>

      {/* The shelf the books land on, with a soft shadow that spreads as the pile builds */}
      <div style={{ position: "relative", width: 620, maxWidth: "95vw" }}>
        <motion.div
          initial={{ opacity: 0, scaleX: 0.4 }}
          animate={{ opacity: 1, scaleX: 1 }}
          transition={{ duration: n > 0 ? landsAt(n - 1) : 0.3, ease: "easeOut" }}
          style={{
            position: "absolute", left: "15%", right: "15%", top: -10, height: 16,
            borderRadius: "50%", background: "rgba(40, 22, 8, 0.35)", filter: "blur(8px)",
          }}
        />
        <div style={{
          position: "relative", height: 26, borderRadius: "6px 6px 0 0", background: "#a9794a",
          boxShadow: "inset 0 2px 0 rgba(255,255,255,0.18), 0 14px 24px rgba(50,28,8,0.35)",
        }} />
        <div style={{ height: 12, background: "#8a5d33" }} />
      </div>
    </div>
  );
}
