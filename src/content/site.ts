export const SITE = {
  name: "Hao Qian",
  /* Home h1 + intro since 2026-09-21 (Hao: the flagship is the book, the piano
   * and the street balloons). "Turning ideas into systems." was the 2026-07
   * line; it stays with Working Theory (feed description, STRATEGY.md history). */
  tagline: "A book, a piano, and balloons on the street.",
  intro:
    "I wrote a book about the patterns behind everyday life, I play the piano at home, and I twist balloons at Melbourne’s markets. On weekdays I lead engineering teams and write down what the work teaches me. Everything worth keeping lives here — permanently.",
  principle:
    "Every meaningful thing I create should eventually have a permanent home here.",
  linkedin: "https://www.linkedin.com/in/hao-qian-9ab0b04b/",
  /* 小红书 (Xiaohongshu) — the Friends Intelligence channel, account
   * 「不内耗的人生」 (confirmed by Hao 2026-09-05; rednote.com mirrors the same id). */
  xiaohongshu: "https://www.xiaohongshu.com/user/profile/60af86df0000000001007b70",
  xiaohongshuHandle: "不内耗的人生",
  github: "https://github.com/qianhaopower",
  amazonAuthor: "https://www.amazon.com/author/haoqian",
  goodreads: "https://www.goodreads.com/author/show/71572056.Hao_Qian",
  /* Google Analytics 4 Measurement ID ("G-XXXXXXXXXX"). Empty = the library
   * counts nothing: no script loads and the footer line stays away. The one
   * place the ID lives — see src/lib/analytics.ts. */
  gaId: "G-KC6Z93B9G2",
};

export type SectionEntry = {
  href: string;
  label: string;
  meta: string;
  blurb: string;
};

/* The five doors (2026-12-30 redesign; Hao: tidy it up, it is a site with a
 * game, films and a daily card now). The site is sorted by what a visitor can
 * do, not by kind of content: play, watch, do, read, and who made it. Every
 * older room keeps its address; the quiet ones are reached from About.
 * `under` lists the rooms that light a door up. */
export type Door = {
  id: "play" | "watch" | "today" | "read" | "about";
  href: string;
  /** Where the door goes in the English edition, when it differs. */
  hrefEn?: string;
  /** One character that says it. */
  glyph: string;
  en: string;
  zh: string;
  under: string[];
};

export const DOORS: Door[] = [
  { id: "play", href: "/fish-run", glyph: "玩", en: "Play", zh: "游戏", under: ["/fish-run"] },
  { id: "watch", href: "/videos", glyph: "看", en: "Watch", zh: "视频", under: ["/videos"] },
  { id: "today", href: "/today", hrefEn: "/today/en", glyph: "做", en: "Today", zh: "今天", under: ["/today"] },
  { id: "read", href: "/read", glyph: "读", en: "Read", zh: "阅读", under: ["/read", "/books", "/writing"] },
  {
    id: "about",
    href: "/about",
    glyph: "我",
    en: "About",
    zh: "关于",
    under: ["/about", "/balloons", "/projects", "/garden", "/talks", "/archive", "/map"],
  },
];

/* The rooms behind About — real rooms with real things in them. Talks joins
 * when there is a talk to show (its page stays at /talks meanwhile). */
export const MORE_ROOMS: { href: string; en: string; zh: string }[] = [
  { href: "/balloons", en: "Balloons", zh: "气球" },
  { href: "/projects", en: "Projects", zh: "项目" },
  { href: "/map", en: "Star map", zh: "星图" },
  { href: "/garden", en: "Garden", zh: "花园" },
  { href: "/archive", en: "Archive", zh: "存档" },
];
