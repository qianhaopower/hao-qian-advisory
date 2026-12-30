"use client";

import { useRef } from "react";
import { T } from "@/components/site/Lang";
import { TILE_CLASS, type Piece } from "@/content/balloon-pieces";

/*
 * The large tile on a piece page (from littlewowballoons.com's stage): the
 * piece floats a little, and a click on it, or on "Enlarge", shows it full
 * screen. A click anywhere closes it again; so does Esc.
 */
export function PieceStage({ piece }: { piece: Piece }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const open = () => dialog.current?.showModal();
  const close = () => dialog.current?.close();
  const { src, width, height, alt } = piece.image;

  return (
    <div className={`relative aspect-square rounded-[28px] p-7 min-[900px]:p-12 ${TILE_CLASS[piece.tile]}`}>
      <button
        type="button"
        onClick={open}
        aria-label={`${piece.name}: enlarge · 放大`}
        className="relative block h-full w-full cursor-zoom-in"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={src}
          alt={alt}
          width={width}
          height={height}
          fetchPriority="high"
          className="balloon-float absolute inset-0 h-full w-full object-contain drop-shadow-[0_10px_0_rgba(27,26,23,0.14)]"
        />
      </button>
      <button
        type="button"
        onClick={open}
        className="absolute bottom-3 right-3 inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-white/85 px-3.5 text-[13px] font-semibold text-tile-ink transition-colors duration-[250ms] hover:bg-white min-[900px]:bottom-5 min-[900px]:right-5"
      >
        <span aria-hidden="true">＋</span>
        <T en="Enlarge" zh="放大" />
      </button>

      <dialog
        ref={dialog}
        aria-label={`${piece.name}, enlarged`}
        onClick={close}
        className={`balloon-lightbox m-0 h-dvh max-h-none w-screen max-w-none cursor-zoom-out p-5 text-tile-ink ${TILE_CLASS[piece.tile]}`}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={src} alt={alt} width={width} height={height} className="h-full w-full object-contain" />
        <button
          type="button"
          onClick={close}
          className="absolute right-4 top-4 inline-flex min-h-[44px] items-center rounded-full bg-white/85 px-4 text-[15px] font-semibold text-tile-ink"
        >
          <T en="Close" zh="关闭" />
        </button>
      </dialog>
    </div>
  );
}
