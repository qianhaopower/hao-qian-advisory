import type { Metadata, Viewport } from "next";
import { PhoneTestPlayer } from "@/components/fish-run/phone-test/PhoneTestPlayer";

/**
 * /fish-run/phone-test: the touch version for phones, a test (Hao, 29 Dec 2026: yes, at its
 * own address). Unlisted: no nav, home, sitemap or search entry. The live game is /fish-run/play.
 */
export const metadata: Metadata = {
  title: "Fish Run, phone test",
  description: "A test of Fish Run on a phone.",
  robots: { index: false, follow: false },
  // Opened from the Home Screen it has the whole screen, on an iPhone too.
  manifest: "/fish-run/phone-test.webmanifest",
  appleWebApp: { capable: true, title: "Fish Run", statusBarStyle: "black-translucent" },
  icons: { apple: "/fish-run/phone-test-icon-180.png" },
};
export const viewport: Viewport = {
  themeColor: "#050922",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: "cover", // the game keeps its buttons clear of the notch itself
};

export default function FishRunPhoneTestPage() {
  return <PhoneTestPlayer />;
}
