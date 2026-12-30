"use client";

import { useEffect, useRef } from "react";
import styles from "./fish-run.module.css";
import { lilita } from "./font";
import { T } from "@/components/site/Lang";

/*
 * The game, at the top of the home page (Hao, 2026-12-28: the front page may be flashy,
 * the game comes first, one press and you play; nothing below it was taken away).
 * The picture is the game's own title art. It leans a little after the mouse, bubbles
 * rise, and four of the fish swim past.
 */
const SWIMMERS = [
  { name: "snappy", top: "38%", width: "clamp(90px, 11vw, 170px)", dur: 26, delay: 2 },
  { name: "zoey", top: "52%", width: "clamp(70px, 8vw, 124px)", dur: 26, delay: 4 },
  { name: "sunny", top: "45%", width: "clamp(60px, 7vw, 108px)", dur: 26, delay: 5.6 },
  { name: "goldie", top: "60%", width: "clamp(80px, 10vw, 150px)", dur: 26, delay: 14 },
];

export function FishRunHero({
  heading = "h2",
  tile = false,
}: {
  heading?: "h1" | "h2";
  /** The home page's Play tile (2026-12-30): the same picture, fish and bubbles in a rounded tile. */
  tile?: boolean;
}) {
  const root = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const Heading = heading;

  useEffect(() => {
    const el = root.current;
    const cv = canvas.current;
    const g = cv?.getContext("2d");
    if (!el || !cv || !g) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let w = 0;
    let h = 0;
    const size = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = el.clientWidth;
      h = el.clientHeight;
      cv.width = w * dpr;
      cv.height = h * dpr;
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    size();
    const bubbles = Array.from({ length: Math.round(Math.min(46, w / 26)) }, () => ({
      x: Math.random(),
      y: Math.random(),
      r: 1.5 + Math.random() ** 3 * 13,
      sway: Math.random() * 6.28,
    }));

    let raf = 0;
    let last = 0;
    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000 || 0);
      last = now;
      g.clearRect(0, 0, w, h);
      for (const b of bubbles) {
        b.y -= (dt * (22 + b.r * 5)) / h;
        if (b.y < -0.05) {
          b.y = 1.05;
          b.x = Math.random();
        }
        const x = b.x * w + Math.sin(now / 900 + b.sway) * (4 + b.r);
        const y = b.y * h;
        g.globalAlpha = Math.min(1, (1.05 - b.y) * 5, (b.y + 0.05) * 6) * 0.75;
        g.beginPath();
        g.arc(x, y, b.r, 0, 6.283);
        g.fillStyle = "rgba(150, 215, 255, 0.13)";
        g.fill();
        g.lineWidth = 1.2;
        g.strokeStyle = "rgba(205, 238, 255, 0.75)";
        g.stroke();
        g.beginPath();
        g.arc(x - b.r * 0.35, y - b.r * 0.35, b.r * 0.2, 0, 6.283);
        g.fillStyle = "#fff";
        g.fill();
      }
      raf = requestAnimationFrame(frame);
    };
    // Only while the picture is on screen.
    const io = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(raf);
      if (e.isIntersecting) raf = requestAnimationFrame(frame);
    });
    io.observe(el);
    const ro = new ResizeObserver(size);
    ro.observe(el);
    const lean = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const r = el.getBoundingClientRect();
      el.style.setProperty("--mx", String(((e.clientX - r.left) / r.width) * 2 - 1));
      el.style.setProperty("--my", String(((e.clientY - r.top) / r.height) * 2 - 1));
    };
    el.addEventListener("pointermove", lean);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      el.removeEventListener("pointermove", lean);
    };
  }, []);

  return (
    <section ref={root} className={`${styles.hero} ${tile ? styles.tile : ""}`} aria-label="Fish Run, the game">
      <div className={styles.art}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/fish-run/house.webp"
          srcSet="/fish-run/house-m.webp 960w, /fish-run/house.webp 1920w"
          sizes="(max-width: 799px) 150vw, 100vw"
          alt="A house cut open at night: four fish swim out of their tank and up through the lit rooms, a crowned mosquito waits in front of the moon"
          fetchPriority="high"
        />
      </div>
      <div className={styles.shade} />
      {SWIMMERS.map((f) => (
        <div
          key={f.name}
          className={styles.swimmer}
          style={{
            top: f.top,
            width: f.width,
            animationDuration: `${f.dur}s`,
            animationDelay: `${f.delay}s`,
          }}
          aria-hidden="true"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`/fish-run/${f.name}.webp`} alt="" />
        </div>
      ))}
      <canvas ref={canvas} className={styles.bubbles} aria-hidden="true" />
      <div className={styles.inner}>
        <div>
          <div className={`meta !text-[11px] ${styles.eyebrow}`} style={{ color: "#cfe6ff" }}>
            <T en="A game by Hao Qian" zh="Hao 做的游戏" />
          </div>
          <Heading className={`${styles.title} ${lilita.className}`}>Fish Run</Heading>
        </div>
        <div>
          <p className={styles.pitch}>
            <T
              en={
                tile
                  ? "Seven pet fish, one big house at night."
                  : "King Mosquito has taken Stingy. Seven pet fish leave the tank and swim through the house at night to bring their friend home."
              }
              zh={
                tile
                  ? "七条小鱼，夜闯大房子，去救朋友。"
                  : "蚊子大王抓走了 Stingy。七条小鱼游出鱼缸，趁夜穿过整栋房子，把朋友救回来。"
              }
            />
          </p>
          {/* A plain link on purpose: the game gets a page of its own, loaded fresh. */}
          <a
            href="/fish-run/play"
            className={`${styles.play} ${lilita.className}`}
            data-ga="fish_run_play_click"
          >
            <span aria-hidden="true">▶</span> <T en="Play now" zh="开始玩" />
          </a>
          <p className={styles.small}>
            <T
              en="Free, in your browser, on a computer or a phone · 1 or 2 players"
              zh="免费，电脑、手机点开就能玩 · 一个人或两个人"
            />
            {heading === "h2" && (
              <>
                {" "}
                · <a href="/fish-run"><T en="About the game" zh="游戏介绍" /></a>
              </>
            )}
          </p>
        </div>
      </div>
    </section>
  );
}
