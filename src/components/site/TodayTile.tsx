"use client";

import { useSyncExternalStore } from "react";
import Link from "next/link";
import {
  PILLARS,
  cardForDay,
  cardText,
  dateKey,
  dayNumber,
  deckPath,
  type DeckCard,
} from "@/lib/today-deck";
import { useSiteLang } from "@/components/site/Lang";

const noChange = () => () => {};

/*
 * The home page's Today tile: today's card, face up, in the visitor's language.
 * The same card everyone gets on /today (cardForDay), so the tile never shows a
 * card the deck would not. Before the browser knows the date the card is blank.
 */
export function TodayTile({ deck }: { deck: DeckCard[] }) {
  const lang = useSiteLang();
  /* The visitor's own calendar day: unknown on the server, read in the browser. */
  const day = useSyncExternalStore(
    noChange,
    () => dateKey(new Date()),
    () => null,
  );
  const card = day ? cardForDay(deck, dayNumber(day)) : null;

  const l = lang ?? "en";
  const text = card ? cardText(card, l) : null;
  const pillar = card ? PILLARS[card.pillar] : null;

  return (
    <Link
      href={deckPath(l)}
      className="tile flex h-full flex-col gap-4 rounded-[28px] bg-sun p-5 text-tile-ink min-[900px]:p-8"
    >
      <span className="inline-flex items-center gap-2 self-start whitespace-nowrap rounded-full bg-tile-ink px-3.5 py-1.5 text-[13px] font-semibold uppercase tracking-[0.08em] text-white">
        <span lang="zh-Hans" className="display text-[16px] leading-none tracking-normal">
          做
        </span>
        {l === "zh" ? "今天" : "Today"}
      </span>
      <div className="flex flex-1 items-center justify-center py-4">
        <div
          lang={l === "zh" ? "zh-Hans" : "en"}
          className="flex min-h-[150px] w-[240px] max-w-full -rotate-[4deg] flex-col gap-3 rounded-[18px] border-[3px] border-tile-ink bg-[#FFFDF8] px-[18px] py-[22px] shadow-[0_6px_0_var(--tile-ink)]"
        >
          {text && pillar && (
            <>
              <div className="text-[12px] font-semibold uppercase tracking-[0.1em] text-[#6A4E00]">
                {l === "zh" ? pillar.zh : pillar.en}
              </div>
              <div className="display whitespace-pre-line text-[25px] leading-[1.25]">
                {text.do}
              </div>
            </>
          )}
        </div>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="text-[15px] leading-[1.4]">
          {l === "zh" ? "今天只做一件事" : "One thing today"}
          <br />
          <span className="text-[#4A3A00]">
            {l === "zh"
              ? `每天一张 · 共 ${deck.length} 张`
              : `One card a day · ${deck.length} cards`}
          </span>
        </div>
        <span className="btn">{l === "zh" ? "翻开今天这张" : "Turn over today’s"}</span>
      </div>
    </Link>
  );
}
