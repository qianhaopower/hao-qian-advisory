"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import web from "@/content/fish-run-phone.json";
import { track } from "@/lib/analytics";
import { Bar, HomeScreenTip, InWeChat, StillThere, SwipeUp, painted, sideways } from "./Waiting";
import styles from "./phone.module.css";
import { lilita } from "../font";
import { installLazyPrograms } from "./lazyPrograms";
import { lieDown, lying } from "./lying";
import { musicPlayer, type MusicPlayer } from "./music";

/*
 * The touch version for phones and tablets (Hao, 29 Dec 2026: yes); a computer gets
 * ../FishRunPlayer.tsx, and ../ForThisDevice.tsx chooses.
 *
 * Runs the Godot web build (scripts/fish-run/pack.mjs says how its files are cut).
 * The engine asks for two files, `<base>.wasm` and `index.pck`; both requests are
 * answered here from the parts, four downloads at a time, each tried again when the
 * connection drops. Once it runs, the game fetches the other rooms by itself, a pack for
 * each level. The build is single-threaded: no special headers are needed.
 *
 * There are two packs of the same game: a phone's browser is closed by the system when it
 * uses too much memory, so its textures stay compressed in the graphics memory
 * (tools/web_textures.py in the game's repository). What the game asks of this page is in
 * window.fishRun (game/platform.gd there): is this a phone, how much room the notch takes,
 * and the films, which a <video> here plays.
 */
const DIR = `/fish-run/web/${web.version}`;
const BASE = `${DIR}/index`;
type Kind = "phone";
const total = (kind: Kind) => web[kind].packBytes + web.wasmPackedBytes;
const MB = (n: number) => Math.round(n / 1e6);

type GodotEngine = { startGame: () => Promise<void> };
declare global {
  interface Window {
    Engine?: new (config: Record<string, unknown>) => GodotEngine;
    fishRun?: { phone: boolean; safe: () => string; film: FilmPlayer; music?: MusicPlayer; ready: () => void; building?: () => number; wait?: (on: boolean, part: number) => void };
  }
}

/** The page's film player, as the game uses it (arena3d/ui/film_player.gd). */
type FilmPlayer = { play: (name: string) => void; stop: () => void; state: () => string; hint: (text: string) => void };
function filmPlayer(box: HTMLElement, video: HTMLVideoElement, skip: HTMLButtonElement, words: HTMLElement, phone: boolean): FilmPlayer {
  let state = "ended";
  let moved = 0;
  let last = -1;
  video.onended = () => (state = "ended");
  video.onerror = () => (state = "failed");
  skip.onclick = () => (state = "skipped");
  const busy = (yes: boolean) => box.toggleAttribute("data-busy", yes);
  video.onplaying = () => busy(false);
  video.onwaiting = () => busy(true);
  // Back from another tab or app: the browser has stopped the film, the game waits for it.
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden && state === "playing" && video.paused) void video.play().catch(() => {});
  });
  return {
    play(name) {
      state = "playing";
      moved = performance.now();
      last = -1;
      video.src = `${DIR}/film/${name}.mp4`;
      video.muted = false;
      box.style.display = "block";
      busy(true);
      video.play().catch((err: Error) => {
        if (state !== "playing" || err.name === "AbortError") return;
        // (sound is not allowed yet: better a silent film than none)
        video.muted = true;
        video.play().catch(() => (state = "failed"));
      });
    },
    stop() {
      state = "ended";
      box.style.display = "none";
      video.pause();
      video.removeAttribute("src");
      video.load(); // lets go of what it had
    },
    state() {
      const now = performance.now();
      if (video.currentTime !== last || document.hidden) {
        last = video.currentTime;
        moved = now;
      }
      if (state === "playing" && now - moved > 15000) state = "failed"; // the line is gone: on without it
      return state;
    },
    hint(text) {
      const el = phone ? skip : words;
      if (el.textContent !== text) el.textContent = text;
    },
  };
}

async function getPart(url: string, onBytes: (n: number) => void): Promise<Uint8Array<ArrayBuffer>> {
  for (let attempt = 1; ; attempt++) {
    let got = 0;
    try {
      const res = await fetch(url);
      if (!res.ok || !res.body) throw new Error(`HTTP ${res.status}`);
      const reader = res.body.getReader();
      const pieces: Uint8Array[] = [];
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        pieces.push(value);
        got += value.length;
        onBytes(value.length);
      }
      const out = new Uint8Array(got);
      let at = 0;
      for (const p of pieces) {
        out.set(p, at);
        at += p.length;
      }
      return out;
    } catch (err) {
      onBytes(-got);
      if (attempt === 5) throw err;
      await new Promise((r) => setTimeout(r, attempt * 1500));
    }
  }
}

function dataStream(kind: Kind, onBytes: (n: number) => void, atTheEnd: () => Promise<void>): ReadableStream<Uint8Array> {
  const jobs: Promise<Uint8Array<ArrayBuffer>>[] = [];
  let started = 0;
  let sent = 0;
  const more = () => {
    while (started < web[kind].parts && started < sent + 4) {
      const job = getPart(`${DIR}/${kind}/data-${String(started).padStart(2, "0")}.bin`, onBytes);
      job.catch(() => {}); // reported when its turn comes
      jobs[started++] = job;
    }
  };
  return new ReadableStream({
    async pull(ctl) {
      more();
      try {
        ctl.enqueue(await jobs[sent]);
        delete jobs[sent];
        sent++;
        more();
        if (sent === web[kind].parts) {
          await atTheEnd();
          ctl.close();
        }
      } catch (err) {
        ctl.error(err);
      }
    },
  });
}

/*
 * The running game reads one piece of a download per frame, and a browser hands out
 * pieces of a few tens of KB: 142 MB took minutes on a fast line. Here the network runs
 * at its own pace and every read gets all that has come since the last one, up to the
 * 1 MB the game takes at a time (download_chunk_size in the game's web_packs.gd).
 */
const READ = 1 << 20;
function gathered(body: ReadableStream<Uint8Array>): ReadableStream<Uint8Array> {
  const reader = body.getReader();
  const waiting: Uint8Array[] = [];
  let ended = false;
  let failed: unknown = null;
  let wake = () => {};
  void (async () => {
    try {
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        waiting.push(value);
        wake();
      }
    } catch (err) {
      failed = err ?? new Error("download broken off");
    }
    ended = true;
    wake();
  })();
  return new ReadableStream<Uint8Array>(
    {
      async pull(ctl) {
        while (!waiting.length && !ended) await new Promise<void>((r) => (wake = r));
        if (!waiting.length) {
          if (failed) ctl.error(failed);
          else ctl.close();
          return;
        }
        const out = new Uint8Array(Math.min(READ, waiting.reduce((n, p) => n + p.length, 0)));
        let at = 0;
        while (at < out.length) {
          const p = waiting[0];
          const n = Math.min(p.length, out.length - at);
          out.set(p.subarray(0, n), at);
          at += n;
          if (n === p.length) waiting.shift();
          else waiting[0] = p.subarray(n);
        }
        ctl.enqueue(out);
      },
      cancel: (why) => reader.cancel(why),
    },
    { highWaterMark: 0 },
  );
}

type State = "asking" | "loading" | "turning" | "starting" | "playing" | "failed";

const kind: Kind = "phone";
const phone = true;
const TOTAL = total(kind);

export function PhonePlayer() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const filmBox = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const skip = useRef<HTMLButtonElement>(null);
  const words = useRef<HTMLParagraphElement>(null);
  const safeArea = useRef<HTMLDivElement>(null);
  const begun = useRef(false);
  const music = useRef<ReturnType<typeof musicPlayer> | null>(null);
  const [state, setState] = useState<State>("loading");
  const [bytes, setBytes] = useState(0);
  const [wait, setWait] = useState<number | null>(null);
  const [error, setError] = useState("");
  const [turned, setTurned] = useState(false);

  const begin = useCallback(async () => {
    if (begun.current) return;
    begun.current = true;
    setState("loading");
    const fail = (err: unknown) => {
      console.error(err);
      setError(err instanceof Error ? err.message : String(err));
      setState("failed");
      track("fish_run_failed", { version: "phone" });
    };
    try {
      if (!document.createElement("canvas").getContext("webgl2")) {
        throw new Error("This browser has no WebGL 2, which the game needs. A current Chrome, Edge, Firefox or Safari has it.");
      }
      let prepared = () => {};
      const ready = new Promise<void>((r) => (prepared = r));
      const programs = installLazyPrograms();
      window.fishRun = {
        phone,
        building: programs.building,
        // The game goes to another room: how much of it is ready, 0 to 1 (room_fade.gd).
        wait: (on, part) => setWait((before) => (on ? Math.max(before ?? 0, part) : null)),
        safe: () => {
          const c = getComputedStyle(safeArea.current!);
          const sides = lying()
            ? [c.paddingTop, c.paddingRight, c.paddingBottom, c.paddingLeft]
            : [c.paddingLeft, c.paddingTop, c.paddingRight, c.paddingBottom];
          return sides.map((v) => parseFloat(v) || 0).join(",");
        },
        film: filmPlayer(filmBox.current!, video.current!, skip.current!, words.current!, phone),
        // The first room is prepared (its shaders built): only now the cover goes, so that
        // nobody sees the picture stand still. A minute at most, whatever happens.
        ready: () => prepared(),
      };
      window.fishRun.music = music.current ?? undefined;
      // Three pixels to a point is nine times the work for a picture nobody can tell apart.
      const real = window.devicePixelRatio;
      Object.defineProperty(window, "devicePixelRatio", { configurable: true, get: () => Math.min(real, 2) });
      // The engine puts the focus on its canvas at the start and at every touch. A browser may
      // scroll the page for that, and scrolling back brings an iPhone's bars back.
      const focus = canvas.current!.focus.bind(canvas.current!);
      canvas.current!.focus = () => focus({ preventScroll: true });
      // The system took the graphics memory away (a phone short of memory does): say so.
      canvas.current!.addEventListener("webglcontextlost", () =>
        fail(new Error("The browser ran out of graphics memory. · 浏览器内存不够了")),
      );
      let sum = 0;
      let shown = 0;
      const onBytes = (n: number) => {
        sum += n;
        const now = performance.now();
        if (now - shown > 120 || sum >= TOTAL) {
          shown = now;
          setBytes(sum);
        }
      };

      const realFetch = window.fetch.bind(window);
      window.fetch = async (input, init) => {
        const url = typeof input === "string" ? input : input instanceof URL ? input.href : input.url;
        if (url.endsWith(`${BASE}.wasm`)) {
          const packed = await getPart(`${DIR}/engine.bin`, onBytes);
          const body = new Blob([packed]).stream().pipeThrough(new DecompressionStream("gzip"));
          return new Response(body, { headers: { "Content-Type": "application/wasm" } });
        }
        if (url === "index.pck") return new Response(dataStream(kind, onBytes, async () => {
          // The start keeps the page busy for seconds, and a busy page cannot turn with the
          // phone: it stood there upright and looked dead (Hao, 29 Dec). So turn first.
          setState("turning");
          await sideways();
          setState("starting");
          await painted();
        }));
        // The other rooms: the game asks for them beside this page (web_packs.gd in the
        // game); they are in the versioned folder.
        const later = new URL(url, window.location.href);
        const file = later.pathname.match(/^\/fish-run\/(room\/\w+\.pck)$/);
        if (file && later.origin === window.location.origin) {
          const res = await realFetch(`${DIR}/${kind}/${file[1]}`, init);
          if (!res.ok || !res.body) return res;
          return new Response(gathered(res.body), { status: res.status, headers: res.headers });
        }
        return realFetch(input, init);
      };

      await new Promise<void>((resolve, reject) => {
        const s = document.createElement("script");
        s.src = `${BASE}.js`;
        s.onload = () => resolve();
        s.onerror = () => reject(new Error("The game's files could not be reached."));
        document.head.appendChild(s);
      });
      const engine = new window.Engine!({
        args: [],
        canvas: canvas.current,
        canvasResizePolicy: 2,
        ensureCrossOriginIsolationHeaders: false,
        executable: BASE,
        mainPack: "index.pck",
        fileSizes: { "index.pck": web[kind].packBytes, [`${BASE}.wasm`]: web.wasmBytes },
        focusCanvas: true,
        gdextensionLibs: [],
      });
      await engine.startGame();
      await Promise.race([ready, new Promise((r) => setTimeout(r, 60000))]);
      setState((s) => (s === "failed" ? s : "playing"));
      canvas.current?.focus();
      track("fish_run_started", { version: "phone" });
    } catch (err) {
      fail(err);
    }
  }, []);

  useEffect(() => {
    // A phone is asked before it downloads anything (it may be on mobile data), and that tap
    // is also what lets the page fill the screen and play sound.
    const t = setTimeout(() => {
      setState("asking");
    }, 0);
    return () => clearTimeout(t);
  }, []);

  const startOnPhone = () => {
    music.current ??= musicPlayer(`${DIR}/music`);
    music.current.unlock();
    video.current?.load(); // (inside a tap: from here on the page may start films with sound)
    // Android fills the screen and turns the picture; an iPhone's browser can do neither.
    const root = document.documentElement;
    // (some browsers inside apps have the call and give no promise back, or throw)
    try {
      void Promise.resolve(root.requestFullscreen?.({ navigationUI: "hide" }))
        .then(() => (screen.orientation as unknown as { lock?: (o: string) => Promise<void> })?.lock?.("landscape"))
        .catch(() => {});
    } catch {}
    void begin();
  };

  // The download is the first part of the bar. Then the engine starts and the first room's
  // shader programs are made: nobody can say how long, so the bar goes on ever slower.
  const loading = state === "loading" || state === "turning" || state === "starting";
  const bar =
    state === "starting" ? <Bar part={0.96} seconds={25} /> : <Bar part={0.02 + 0.6 * Math.min(1, bytes / TOTAL)} seconds={0.4} />;
  const saying =
    state === "starting"
      ? "Getting the room ready · 正在准备画面，马上就好"
      : state === "turning"
        ? "Downloaded. It starts when your phone is sideways · 下载好了，横过来就开始"
        : `Filling the tank: ${MB(bytes)} of ${MB(TOTAL)} MB · 正在下载`;

  return (
    <>
    <div className={`${styles.player} ${turned ? styles.lying : ""}`}>
      <canvas ref={canvas} id="canvas" className={styles.canvas} tabIndex={0} />
      {state !== "playing" && (
        <div className={styles.cover}>
          <h1 className={`${styles.title} ${lilita.className}`} style={{ fontSize: "clamp(48px, 8vw, 104px)" }}>
            Fish Run
          </h1>
          {state === "asking" && (
            <>
              <p className={styles.pitch}>
                Hold your phone sideways and play with your thumbs.
                <br />
                手机横过来，用两个拇指玩。
              </p>
              <button type="button" className={`${styles.play} ${lilita.className}`} onClick={startOnPhone}>
                Play
              </button>
              <p className={styles.small} style={{ margin: 0 }}>
                It downloads {MB(TOTAL)} MB first; Wi-Fi is better. · 先下载 {MB(TOTAL)} MB，最好连上 Wi-Fi
              </p>
              <HomeScreenTip />
              <InWeChat />
            </>
          )}
          {loading && (
            <>
              {bar}
              <p className={styles.small} style={{ margin: 0 }}>
                {saying}
              </p>
            </>
          )}
          {state === "failed" && (
            <>
              <p className={styles.pitch}>The game could not start. {error}</p>
              <button type="button" className={`${styles.play} ${lilita.className}`} onClick={() => window.location.reload()}>
                Try again
              </button>
            </>
          )}
          <p className={styles.small} style={{ margin: 0 }}>
            {/* A full page load on purpose: it stops the engine. */}
            {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
            <a href="/">← Back to haoqian.co</a>
          </p>
        </div>
      )}
      <div ref={filmBox} className={styles.film}>
        <video ref={video} playsInline preload="auto" />
        <button ref={skip} type="button" className={styles.skip} />
        <p ref={words} />
        <div className={styles.filmBar}>
          <Bar part={0.9} seconds={12} />
        </div>
      </div>
      {wait !== null && (
        <div className={styles.wait}>
          <Bar part={0.05 + 0.93 * wait} seconds={wait > 0 ? 0.5 : 6} />
          <p className={styles.small} style={{ margin: 0 }}>Getting the next room ready · 正在布置房间</p>
        </div>
      )}
      {state === "playing" && <StillThere />}
      <div ref={safeArea} className={styles.safe} aria-hidden />
      {state !== "asking" && (
        <div className={styles.turn}>
          <p className={styles.pitch}>Turn your phone sideways<br />把手机横过来</p>
          {loading && (
            <>
              {bar}
              <p className={styles.small} style={{ margin: 0 }}>{saying}</p>
            </>
          )}
          <button
            type="button"
            className={styles.leave}
            onClick={() => {
              lieDown(canvas.current!);
              setTurned(true);
            }}
          >
            It does not turn? Tap here · 转不过来？点这里直接玩
          </button>
          <InWeChat />
        </div>
      )}
      {state !== "asking" && state !== "failed" && (
        <SwipeUp playing={state === "playing"}>
          {loading && (
            <>
              {bar}
              <p className={styles.small} style={{ margin: 0 }}>{state === "turning" ? "Downloaded · 下载好了" : saying}</p>
            </>
          )}
        </SwipeUp>
      )}
    </div>
    {/* Something to scroll: an iPhone's browser hides its bars only when a page scrolls. */}
    <div className={styles.tall} aria-hidden />
    </>
  );
}
