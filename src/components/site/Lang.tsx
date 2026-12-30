"use client";

import { useEffect, useState } from "react";

/*
 * Two languages (2026-12-30; Hao: many readers come from 小红书). The shell is
 * written twice and CSS shows one set — see globals.css and the script in
 * layout.tsx. The works keep their own language: nothing is translated here.
 */

export type SiteLang = "en" | "zh";

/** The same words in both languages; the page shows one. */
export function T({ en, zh }: { en: React.ReactNode; zh: React.ReactNode }) {
  return (
    <>
      <span data-l="en">{en}</span>
      <span data-l="zh" lang="zh-Hans">
        {zh}
      </span>
    </>
  );
}

function current(): SiteLang {
  return document.documentElement.getAttribute("data-lang") === "zh" ? "zh" : "en";
}

/** The language the shell is showing — for client pieces that pick their own words. */
export function useSiteLang(): SiteLang | null {
  const [lang, setLang] = useState<SiteLang | null>(null);
  useEffect(() => {
    const read = () => setLang(current());
    read();
    const seen = new MutationObserver(read);
    seen.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-lang"],
    });
    return () => seen.disconnect();
  }, []);
  return lang;
}

export function LangToggle() {
  const lang = useSiteLang();
  const choose = (l: SiteLang) => {
    document.documentElement.setAttribute("data-lang", l);
    try {
      localStorage.setItem("lang", l);
    } catch {
      /* private mode: the choice lasts for this page */
    }
  };
  const item = (l: SiteLang, label: string) => (
    <button
      type="button"
      onClick={() => choose(l)}
      aria-pressed={lang === l}
      lang={l === "zh" ? "zh-Hans" : "en"}
      className={`min-h-[38px] min-w-[44px] rounded-full px-3 text-[14px] font-semibold transition-colors duration-[250ms] ${
        lang === l ? "bg-sun text-tile-ink" : "text-ink hover:bg-surface"
      }`}
    >
      {label}
    </button>
  );
  return (
    <div
      role="group"
      aria-label="Language · 语言"
      className="inline-flex flex-none rounded-full border-2 border-line p-[3px]"
    >
      {item("zh", "中文")}
      {item("en", "EN")}
    </div>
  );
}
