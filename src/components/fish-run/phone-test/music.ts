/*
 * The game's music on a phone (arena3d/music3d.gd in the game's repository): four players,
 * one for each layer of the music, that the browser streams from .m4a files. The engine
 * would decode a whole tune before its first note, a stop of over a second on a phone, and
 * keep it in memory, 60 MB for three minutes.
 *
 * The volume goes through Web Audio: an iPhone's <audio> has no volume of its own.
 * unlock() must be called inside a tap, or the browser refuses to play.
 */
export type MusicPlayer = {
  play: (layer: string, name: string, from: number) => void;
  stop: (layer: string) => void;
  volume: (layer: string, v: number) => void;
};

const LAYERS = ["calm", "intense", "title", "sting"];

export function musicPlayer(base: string): MusicPlayer & { unlock: () => void } {
  type Layer = { el: HTMLAudioElement; gain: GainNode; wanted: boolean; from: number };
  const layers = new Map<string, Layer>();
  let ctx: AudioContext | null = null;

  const go = (l: Layer) => {
    if (l.wanted && !document.hidden) void l.el.play().catch(() => {}); // (refused before the first tap: tried again below)
  };
  const wake = () => {
    if (!ctx) return;
    if (document.hidden) {
      layers.forEach((l) => l.el.pause());
      return;
    }
    if (ctx.state !== "running") void ctx.resume().catch(() => {});
    layers.forEach((l) => l.el.paused && go(l));
  };
  const layer = (name: string): Layer => {
    let l = layers.get(name);
    if (!l) {
      ctx ??= new AudioContext({ latencyHint: "playback" });
      const el = new Audio();
      el.preload = "auto";
      const gain = ctx.createGain();
      gain.gain.value = 0;
      ctx.createMediaElementSource(el).connect(gain).connect(ctx.destination);
      const made: Layer = { el, gain, wanted: false, from: 0 };
      // Round again, from where the loop begins (an opening is heard once).
      el.onended = () => {
        if (!made.wanted || made.from < 0) return;
        el.currentTime = made.from;
        go(made);
      };
      l = made;
      layers.set(name, l);
    }
    return l;
  };
  document.addEventListener("visibilitychange", wake);
  window.addEventListener("pointerup", wake);
  window.addEventListener("keydown", wake);

  return {
    unlock() {
      for (const name of LAYERS) {
        const { el } = layer(name);
        // (one start inside the tap lets this element play by itself from then on)
        el.src = `${base}/sting_win.m4a`;
        void el.play().then(() => layers.get(name)?.wanted || el.pause()).catch(() => {});
      }
      wake();
    },
    play(name, file, from) {
      const l = layer(name);
      l.wanted = true;
      l.from = from;
      l.gain.gain.cancelScheduledValues(0);
      l.gain.gain.value = 0;
      l.el.src = `${base}/${file}.m4a`;
      go(l);
    },
    stop(name) {
      const l = layers.get(name);
      if (!l) return;
      l.wanted = false;
      l.gain.gain.cancelScheduledValues(0);
      l.gain.gain.value = 0;
      l.el.pause();
    },
    volume(name, v) {
      const l = layer(name);
      l.gain.gain.setTargetAtTime(Math.min(1, v), l.gain.context.currentTime, 0.02);
    },
  };
}
