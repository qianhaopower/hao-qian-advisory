"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { T } from "@/components/site/Lang";
import { Star, Stars } from "@/components/balloons/Stars";
import {
  TILE_CLASS,
  difficultyBand,
  difficultyName,
  difficultyNameZh,
  pieceNumber,
  pieces,
} from "@/content/balloon-pieces";

/*
 * The collection grid with its difficulty filter (from littlewowballoons.com).
 * The chosen difficulty lives in the address (?difficulty=3), so it survives
 * going into a piece and back, and a filtered view can be shared as a link.
 */
const PARAM = "difficulty";
const CHANGED = "littlewow:difficulty";

function subscribe(onChange: () => void) {
  window.addEventListener("popstate", onChange);
  window.addEventListener(CHANGED, onChange);
  return () => {
    window.removeEventListener("popstate", onChange);
    window.removeEventListener(CHANGED, onChange);
  };
}

const readAddress = () => new URLSearchParams(window.location.search).get(PARAM);
const readOnServer = () => null;

const numbered = pieces.map((piece, index) => ({ piece, index, band: difficultyBand(piece.difficulty) }));
const bands = [...new Set(numbered.map((entry) => entry.band))].sort((a, b) => a - b);

/** The stars a band is known by: its own number, or the real figure for the one off the scale. */
const bandStars = (band: number) =>
  band > 5
    ? Math.max(...numbered.filter((entry) => entry.band === band).map((entry) => entry.piece.difficulty))
    : band;

function choose(band: number | null) {
  const url = new URL(window.location.href);
  if (band === null) url.searchParams.delete(PARAM);
  else url.searchParams.set(PARAM, String(bandStars(band)));
  window.history.replaceState(null, "", url);
  window.dispatchEvent(new Event(CHANGED));
}

const chip =
  "inline-flex min-h-[44px] min-w-[52px] items-center justify-center gap-1 rounded-full border-2 px-4 text-[15px] font-semibold transition-colors duration-[250ms]";
const chipOn = "border-sun bg-sun text-tile-ink";
const chipOff = "border-line text-ink hover:bg-surface";

export function Collection() {
  const requested = Number(useSyncExternalStore(subscribe, readAddress, readOnServer));
  const active = requested >= 1 ? (bands.find((band) => band === difficultyBand(requested)) ?? null) : null;
  const shown = active === null ? numbered : numbered.filter((entry) => entry.band === active);

  return (
    <>
      <div className="mt-6 flex flex-wrap items-center gap-2" role="group" aria-label="Filter by difficulty · 按难度筛选">
        <button
          type="button"
          className={`${chip} ${active === null ? chipOn : chipOff}`}
          aria-pressed={active === null}
          onClick={() => choose(null)}
        >
          <T en="All" zh="全部" />
        </button>
        {bands.map((band) => (
          <button
            key={band}
            type="button"
            className={`${chip} ${active === band ? chipOn : chipOff}`}
            aria-pressed={active === band}
            aria-label={`${bandStars(band)} ${band === 1 ? "star" : "stars"}: ${difficultyName(bandStars(band))}`}
            onClick={() => choose(active === band ? null : band)}
          >
            {bandStars(band)}
            <Star fill={1} />
          </button>
        ))}
      </div>
      <p className="mt-3 text-[14px] text-ink-2" aria-live="polite">
        {active === null ? (
          <T en="One star is a first twist; five is the hardest." zh="一颗星是入门，五颗星最难。" />
        ) : (
          <T
            en={`${difficultyName(bandStars(active))} · ${shown.length} of ${numbered.length}`}
            zh={`${difficultyNameZh(bandStars(active))} · ${numbered.length} 件里的 ${shown.length} 件`}
          />
        )}
      </p>

      <ul className="mt-6 grid grid-cols-2 gap-3 min-[700px]:grid-cols-3 min-[1000px]:grid-cols-4 min-[1000px]:gap-5">
        {shown.map(({ piece, index }) => (
          <li key={piece.slug}>
            <Link
              href={`/balloons/${piece.slug}`}
              className={`tile flex h-full flex-col rounded-[22px] p-3 text-tile-ink min-[700px]:rounded-[28px] min-[700px]:p-4 ${TILE_CLASS[piece.tile]}`}
            >
              <span className="flex items-center justify-between gap-2 text-[12px] font-semibold">
                <span>No. {pieceNumber(index)}</span>
                <Stars value={piece.difficulty} />
              </span>
              <span className="relative my-3 block aspect-square">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={piece.image.src}
                  alt=""
                  width={piece.image.width}
                  height={piece.image.height}
                  loading="lazy"
                  decoding="async"
                  className="balloon-thumb absolute inset-0 h-full w-full object-contain drop-shadow-[0_6px_0_rgba(27,26,23,0.14)]"
                />
              </span>
              <span className="display text-[17px] leading-[1.15] min-[700px]:text-[20px]">
                <T en={piece.name} zh={piece.nameZh} />
              </span>
              <span className="mt-0.5 text-[13px] opacity-75">
                <T en={<span lang="zh-Hans">{piece.nameZh}</span>} zh={<span lang="en">{piece.name}</span>} />
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
