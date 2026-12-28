import localFont from "next/font/local";

/* The game's own title face (Lilita One, SIL OFL: LilitaOne-OFL.txt beside it).
 * Only Fish Run wears it; the library keeps its three voices. */
export const lilita = localFont({
  src: "./LilitaOne-Regular.ttf",
  display: "swap",
  adjustFontFallback: false,
});
