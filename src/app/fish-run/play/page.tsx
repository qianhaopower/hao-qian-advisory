import type { Metadata, Viewport } from "next";
import { FishRunPlayer } from "@/components/fish-run/FishRunPlayer";

/** /fish-run/play: the game itself, full window, no site shell. */
export const metadata: Metadata = {
  title: "Play Fish Run",
  description: "Fish Run, in your browser. Keyboard or game controller, one or two players.",
  alternates: { canonical: "/fish-run" },
};
export const viewport: Viewport = { themeColor: "#050922" };

export default function FishRunPlayPage() {
  return <FishRunPlayer />;
}
