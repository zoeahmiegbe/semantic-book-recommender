// Stable spine color per book: the same book_id always picks the same palette entry.
// Dark spines use Pale Oak text; the two light accents use dark brown.
const PALE_OAK = "#d9cab3";
export const DARK_INK = "#24160b";

export const PALETTE = [
  { name: "Night Bordeaux", bg: "#5e0b15", ink: PALE_OAK },
  { name: "Burnt Rose", bg: "#90323d", ink: PALE_OAK },
  { name: "Rust Maroon", bg: "#581908", ink: PALE_OAK },
  { name: "Bronze", bg: "#bc8034", ink: DARK_INK },
  { name: "Dusty Rose", bg: "#BB7E8C", ink: DARK_INK },
  { name: "Mauve Plum", bg: "#59344F", ink: PALE_OAK },
  { name: "Dark Plum", bg: "#42213D", ink: PALE_OAK },
  { name: "Ink Violet", bg: "#372554", ink: PALE_OAK },
  { name: "Deep Forest", bg: "#16302B", ink: PALE_OAK },
  { name: "Cocoa", bg: "#564138", ink: PALE_OAK },
  { name: "Moss", bg: "#4A5233", ink: PALE_OAK },
  { name: "Ink Navy", bg: "#1F2A44", ink: PALE_OAK },
];

export function spineColor(bookId: number) {
  return PALETTE[bookId % PALETTE.length];
}