"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import web from "@/content/fish-run-web.json";
import { track } from "@/lib/analytics";
import styles from "./fish-run.module.css";
import { lilita } from "./font";

/*
 * Runs the Godot web build (scripts/fish-run/pack.mjs says how its files are cut).
 * The engine asks for two files, `<base>.wasm` and `index.pck`; both requests are
 * answered here from the parts, four downloads at a time, each tried again when the
 * connection drops. Once it runs, the game fetches the rest of the house and the films by
 * itself, one after another. The build is single-threaded: no special headers are needed.
 */
const DIR = `/fish-run/web/${web.version}`;
const BASE = `${DIR}/index`;
const TOTAL = web.packBytes + web.wasmPackedBytes;
const MB = (n: number) => Math.round(n / 1e6);

type GodotEngine = { startGame: () => Promise<void> };
declare global {
  interface Window {
    Engine?: new (config: Record<string, unknown>) => GodotEngine;
  }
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

function dataStream(onBytes: (n: number) => void): ReadableStream<Uint8Array> {
  const jobs: Promise<Uint8Array<ArrayBuffer>>[] = [];
  let started = 0;
  let sent = 0;
  const more = () => {
    while (started < web.parts && started < sent + 4) {
      const job = getPart(`${DIR}/data-${String(started).padStart(2, "0")}.bin`, onBytes);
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
        if (sent === web.parts) ctl.close();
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

type State = "asking" | "loading" | "starting" | "playing" | "failed";

export function FishRunPlayer() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const begun = useRef(false);
  const [state, setState] = useState<State>("loading");
  const [bytes, setBytes] = useState(0);
  const [error, setError] = useState("");
  const [idle, setIdle] = useState(false);

  const begin = useCallback(async () => {
    if (begun.current) return;
    begun.current = true;
    setState("loading");
    const fail = (err: unknown) => {
      console.error(err);
      setError(err instanceof Error ? err.message : String(err));
      setState("failed");
      track("fish_run_failed");
    };
    try {
      if (!document.createElement("canvas").getContext("webgl2")) {
        throw new Error("This browser has no WebGL 2, which the game needs. A current Chrome, Edge, Firefox or Safari has it.");
      }
      let sum = 0;
      let shown = 0;
      const onBytes = (n: number) => {
        sum += n;
        const now = performance.now();
        if (now - shown > 120 || sum >= TOTAL) {
          shown = now;
          setBytes(sum);
          if (sum >= TOTAL) setState((s) => (s === "loading" ? "starting" : s));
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
        if (url === "index.pck") return new Response(dataStream(onBytes));
        // The other rooms and the films: the game asks for them beside this page
        // (web_packs.gd in the game); they are in the versioned folder.
        const later = new URL(url, window.location.href);
        const file = later.pathname.match(/^\/fish-run\/(rooms\.pck|film\/[\w-]+\.ogv)$/);
        if (file && later.origin === window.location.origin) {
          const res = await realFetch(`${DIR}/${file[1]}`, init);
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
        fileSizes: { "index.pck": web.packBytes, [`${BASE}.wasm`]: web.wasmBytes },
        focusCanvas: true,
        gdextensionLibs: [],
      });
      await engine.startGame();
      setState("playing");
      canvas.current?.focus();
      track("fish_run_started");
    } catch (err) {
      fail(err);
    }
  }, []);

  useEffect(() => {
    // The web version has no touch controls: a phone is asked before it downloads anything.
    const touchOnly = !window.matchMedia("(any-pointer: fine)").matches;
    const t = setTimeout(() => (touchOnly ? setState("asking") : void begin()), 0);
    return () => clearTimeout(t);
  }, [begin]);

  // The full screen button steps aside while nobody moves the mouse.
  useEffect(() => {
    if (state !== "playing") return;
    let t = setTimeout(() => setIdle(true), 4000);
    const wake = () => {
      setIdle(false);
      clearTimeout(t);
      t = setTimeout(() => setIdle(true), 2500);
    };
    window.addEventListener("pointermove", wake);
    return () => {
      clearTimeout(t);
      window.removeEventListener("pointermove", wake);
    };
  }, [state]);

  const fullScreen = () => {
    if (document.fullscreenElement) void document.exitFullscreen();
    else void document.documentElement.requestFullscreen?.().catch(() => {});
    canvas.current?.focus();
  };

  const percent = Math.min(100, Math.floor((bytes / TOTAL) * 100));

  return (
    <div className={styles.player}>
      <canvas ref={canvas} id="canvas" className={styles.canvas} tabIndex={0} />
      {state !== "playing" && (
        <div className={styles.cover}>
          <h1 className={`${styles.title} ${lilita.className}`} style={{ fontSize: "clamp(48px, 8vw, 104px)" }}>
            Fish Run
          </h1>
          {state === "asking" && (
            <>
              <p className={styles.pitch}>
                This version is played with a keyboard or a game controller, so
                it needs a computer. Open haoqian.co there.
                <br />
                网页版要用键盘或手柄，请在电脑上打开。
              </p>
              <button type="button" className={styles.small} style={{ textDecoration: "underline" }} onClick={() => void begin()}>
                I have a keyboard or a controller: load it here ({MB(TOTAL)} MB)
              </button>
            </>
          )}
          {(state === "loading" || state === "starting") && (
            <>
              <div
                className={styles.bar}
                role="progressbar"
                aria-label="Loading the game"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={percent}
              >
                <div style={{ width: `${percent}%` }} />
              </div>
              <p className={styles.small} style={{ margin: 0 }}>
                {state === "starting"
                  ? "Waking the fish… · 正在启动"
                  : `Filling the tank: ${MB(bytes)} of ${MB(TOTAL)} MB · 第一次打开要下载一会儿`}
              </p>
              <div className={styles.keys}>
                <span><b>Player 1</b> · WASD swim · Space dash, OK</span>
                <span><b>Player 2</b> · Arrows swim · Enter dash</span>
                <span>F fire · G special · Q weapon · E up</span>
                <span>K fire · L special · J weapon · U up</span>
              </div>
              <p className={styles.small} style={{ margin: 0 }}>
                A game controller works too: plug it in and press any button.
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
      <button type="button" className={`${styles.tool} ${idle ? styles.toolIdle : ""}`} onClick={fullScreen}>
        Full screen
      </button>
    </div>
  );
}
