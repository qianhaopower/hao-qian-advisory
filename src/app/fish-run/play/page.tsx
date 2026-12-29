import type { Metadata, Viewport } from "next";
import { ForThisDevice } from "@/components/fish-run/ForThisDevice";

/** /fish-run/play: the game itself, full window, no site shell. */
export const metadata: Metadata = {
  title: "Play Fish Run",
  description: "Fish Run, in your browser. On a computer with a keyboard or a game controller, on a phone with your thumbs.",
  alternates: { canonical: "/fish-run" },
  // Opened from a phone's Home Screen it has the whole screen, on an iPhone too.
  manifest: "/fish-run/play.webmanifest",
  appleWebApp: { capable: true, title: "Fish Run", statusBarStyle: "black-translucent" },
  icons: { apple: "/fish-run/phone-icon-180.png" },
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
  return <ForThisDevice />;
}
