import type { Metadata } from "next";
import {
  Newsreader,
  Instrument_Sans,
  IBM_Plex_Mono,
  Noto_Serif_SC,
  Noto_Sans_SC,
  Bricolage_Grotesque,
} from "next/font/google";
import "./globals.css";
import { SITE } from "@/content/site";
import { Analytics } from "@/components/site/Analytics";

const newsreader = Newsreader({
  variable: "--font-newsreader",
  subsets: ["latin"],
  style: ["normal", "italic"],
  weight: ["300", "400", "500", "600"],
});

const instrumentSans = Instrument_Sans({
  variable: "--font-instrument",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

const plexMono = IBM_Plex_Mono({
  variable: "--font-plex-mono",
  subsets: ["latin"],
  weight: ["400", "500"],
});

/* Chinese display face for the /today cards (2026-11): Noto Serif SC Black.
 * Not preloaded — the browser fetches only the unicode-range slices a page
 * actually uses, so pages without Chinese display type pay nothing. */
const notoSerifSC = Noto_Serif_SC({
  variable: "--font-noto-serif-sc",
  weight: ["900"],
  preload: false,
  display: "swap",
});

/* The display voice since the 2026-12-30 redesign: Bricolage Grotesque for
 * Latin, Noto Sans SC for Chinese (not preloaded: only the slices in use). */
const bricolage = Bricolage_Grotesque({
  variable: "--font-bricolage",
  subsets: ["latin"],
  weight: ["800"],
});

const notoSansSC = Noto_Sans_SC({
  variable: "--font-noto-sans-sc",
  weight: ["500", "900"],
  preload: false,
  display: "swap",
});

/* Which language the shell speaks, decided before first paint: the visitor's
 * own choice if they made one, else the browser's language. See globals.css. */
const LANG_SCRIPT = `try{var l=localStorage.getItem("lang");if(l!=="zh"&&l!=="en"){l=/^zh/i.test(navigator.language||"")?"zh":"en"}document.documentElement.setAttribute("data-lang",l)}catch(e){}`;

export const metadata: Metadata = {
  metadataBase: new URL("https://haoqian.co"),
  title: {
    default: "Hao Qian — A book, a piano, and balloons on the street",
    template: "%s · Hao Qian",
  },
  description:
    "The library of Hao Qian: a book, a piano, balloons on the street — and Working Theory essays, videos, projects and a digital garden. A permanent home for a life's work.",
  openGraph: {
    title: "Hao Qian — A book, a piano, and balloons on the street",
    description:
      "A library, not a website. Books, essays, projects, talks and ideas — collected permanently.",
    url: "https://haoqian.co",
    siteName: "HaoQian.co",
    type: "website",
  },
  alternates: {
    types: { "application/rss+xml": "/feed.xml" },
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: LANG_SCRIPT }} />
      </head>
      <body
        className={`${newsreader.variable} ${instrumentSans.variable} ${plexMono.variable} ${notoSerifSC.variable} ${bricolage.variable} ${notoSansSC.variable} antialiased`}
      >
        {children}
        {/* the visitor counter — nothing loads while SITE.gaId is empty */}
        {SITE.gaId && <script async src="/visits.js" />}
        <Analytics />
      </body>
    </html>
  );
}
