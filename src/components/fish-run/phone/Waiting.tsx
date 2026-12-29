"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import styles from "./phone.module.css";

/*
 * What people see while they wait (Hao, 29 Dec 2026: a bar at every wait, "or people think
 * it has died"), and the ways to get the browser's own bars off a phone lying on its side.
 *
 * The page itself stands still while the engine starts or builds a room. So everything that
 * moves here moves by transform and opacity alone: the browser goes on with those by itself.
 */

/** Two frames later: what React was just told is on the screen. */
export const painted = () =>
  new Promise<void>((done) => {
    const late = setTimeout(done, 400); // (a page in the background draws no frames)
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        clearTimeout(late);
        done();
      }),
    );
  });

/** Comes back when the phone lies on its side and has settled; with bars to swipe away, up to 4 s later. */
export async function sideways() {
  const rest = (ms: number) => new Promise((done) => setTimeout(done, ms));
  while (window.innerWidth <= window.innerHeight) await rest(100);
  await rest(500);
  for (let i = 0; i < 40 && document.querySelector("[data-swipe]"); i++) await rest(100);
}

/** Goes to `part` (0 to 1) in `seconds`, ever slower, with a light that never stops. */
export function Bar({ part, seconds }: { part: number; seconds: number }) {
  return (
    <div className={styles.bar} role="progressbar" aria-label="Loading">
      <div
        className={styles.fill}
        style={{
          transform: `translateX(${(Math.min(1, part) - 1) * 100}%)`,
          transition: `transform ${seconds}s cubic-bezier(0.1, 0.6, 0.3, 1)`,
        }}
      />
      <div className={styles.light} />
    </div>
  );
}

/**
 * Shows by itself when the page has stood still for a third of a second while the game runs
 * (a menu that opens slowly): its fading in is started over and over, and only a page that
 * stands still lets it get that far.
 */
export function StillThere() {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const fade = box.current!.animate([{ opacity: 0 }, { opacity: 0, offset: 0.035 }, { opacity: 1, offset: 0.05 }, { opacity: 1 }], {
      duration: 10000,
      fill: "forwards",
    });
    const t = setInterval(() => (fade.currentTime = 0), 120);
    return () => {
      clearInterval(t);
      fade.cancel();
    };
  }, []);
  return (
    <div ref={box} className={styles.still} aria-hidden>
      <Bar part={0.5} seconds={0} />
    </div>
  );
}

const canFill = () => !!document.documentElement.requestFullscreen;
const standalone = () =>
  window.matchMedia("(display-mode: standalone), (display-mode: fullscreen)").matches ||
  !!(navigator as unknown as { standalone?: boolean }).standalone;

/** Opened from a WeChat chat or Moments: a browser of its own, with bars that never go away. */
const weChat = () => /MicroMessenger/i.test(navigator.userAgent);
const never = () => () => {};

export function InWeChat() {
  const show = useSyncExternalStore(never, weChat, () => false);
  if (!show) return null;
  return (
    <p className={styles.small} style={{ margin: 0 }}>
      微信里也能玩。想更顺、画面更大：点右上角「···」→「在浏览器打开」
    </p>
  );
}

/** An iPhone's browser lets no page fill the screen; opened from the Home Screen it does. */
export function HomeScreenTip() {
  const show = useSyncExternalStore(
    never,
    () => !canFill() && !standalone() && !weChat(),
    () => false,
  );
  if (!show) return null;
  return (
    <p className={styles.small} style={{ margin: 0 }}>
      Full screen on an iPhone: Share, then Add to Home Screen, and open it there.
      <br />
      iPhone 想全屏玩：点「分享」→「添加到主屏幕」，再从主屏幕打开
    </p>
  );
}

/** On its side with the browser's bars showing: how much lower the page is than the screen. */
function barsShow(): boolean {
  if (canFill() || standalone() || weChat()) return false;
  return window.innerWidth > window.innerHeight && window.innerHeight < Math.min(screen.width, screen.height) - 24;
}

/**
 * Asks for one swipe up, which hides the bars. Asked until it is done or waved away. The bars
 * can come back later (Safari shows them after a tap near the top, for one), and the game
 * itself takes every finger: a small sign at the top stays there to swipe on while they show.
 */
export function SwipeUp({ playing, children }: { playing: boolean; children?: ReactNode }) {
  const [over, setOver] = useState(false);
  const [again, setAgain] = useState(false);
  const bars = useSyncExternalStore(
    (changed) => {
      window.addEventListener("resize", changed);
      return () => window.removeEventListener("resize", changed);
    },
    barsShow,
    () => false,
  );
  const wasAsked = useRef(false);
  useEffect(() => {
    if (bars) wasAsked.current = true;
    // (on its side, and the bars are gone: never ask over the whole picture again, not in a fight)
    else if (wasAsked.current && window.innerWidth > window.innerHeight) setTimeout(() => setOver(true), 0);
  }, [bars]);
  useEffect(() => {
    if (!again) return;
    const t = setTimeout(() => setAgain(false), 4000);
    return () => clearTimeout(t);
  }, [again]);
  if (!bars) return null;
  // (never over a fight: it goes on underneath)
  if (over || playing)
    return (
      <>
        {again && (
          <div className={`${styles.swipe} ${styles.swipeClear}`}>
            <div className={styles.arrow} aria-hidden>
              ↑
            </div>
          </div>
        )}
        <button type="button" className={styles.swipeSign} onClick={() => setAgain(true)}>
          <span>↑ Swipe up here for full screen · 在这里往上滑，全屏</span>
        </button>
      </>
    );
  return (
    <div className={styles.swipe} data-swipe>
      <div className={styles.arrow} aria-hidden>
        ↑
      </div>
      <p className={styles.pitch} style={{ margin: 0 }}>
        Swipe up to hide the browser&apos;s bars
        <br />
        往上滑一下，把浏览器的栏收起来
      </p>
      {children}
      <button type="button" className={styles.leave} onClick={() => setOver(true)}>
        Play like this · 就这样玩
      </button>
    </div>
  );
}
