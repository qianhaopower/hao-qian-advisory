import type { Metadata, Viewport } from "next";
import { FishRunPlayer } from "@/components/fish-run/FishRunPlayer";

/** /fish-run/play: the game itself, full window, no site shell. */
export const metadata: Metadata = {
  title: "Play Fish Run",
  description: "Fish Run, in your browser. On a computer with a keyboard or a controller, on a phone with your thumbs.",
  alternates: { canonical: "/fish-run" },
};
export const viewport: Viewport = {
  themeColor: "#050922",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: "cover", // the game keeps its buttons clear of the notch itself
};

export default function FishRunPlayPage() {
  return <FishRunPlayer />;
}
