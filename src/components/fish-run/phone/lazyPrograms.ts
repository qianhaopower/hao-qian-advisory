/*
 * Builds the game's shader programs later and in the background.
 *
 * The engine builds every program a material could need as soon as the material exists, and
 * waits for each. Level 1 alone asks for about 290 and draws with about 90. Chrome keeps
 * them from the last visit; Safari has to make them all, about 0.1 s each on a fast Mac:
 * the page stood still for half a minute or more on an iPhone, or the browser took the
 * graphics away (29 Dec 2026).
 *
 * So between the engine and WebGL: a program is only noted when the engine makes it, and
 * the engine is told that all went well. The first time something is drawn with it, the
 * browser starts building it on its own threads (KHR_parallel_shader_compile), and what
 * should have been drawn is left out until it is ready. Only things in the room are left out,
 * the big programs; the menus, the steps from the room to the screen, skins and particles
 * wait for theirs. (Left out once, one of those kept the room's picture still for good in
 * Safari, seen in a WebKit window on 29 Dec.)
 *
 * install() must run before the engine makes its WebGL context. building() says how many
 * programs are on their way; the game keeps its warm-up (arena3d/warmup.gd) going, behind
 * the cover or in the dark, until there are none.
 */
export type Programs = { building: () => number; built: () => number };

const COMPLETION_STATUS = 0x91b1;

class LazyLocation {
  real: WebGLUniformLocation | null | undefined = undefined;
  constructor(
    readonly program: Lazy,
    readonly name: string,
  ) {}
}

type Lazy = WebGLProgram & {
  lazy?: {
    state: "noted" | "building" | "ready";
    shaders: (WebGLShader & { source?: string })[];
    names?: { name: string; size: number }[];
    blocks: string[];
    bindings: [number, number][];
    uniforms: Map<LazyLocation, () => void>;
    asked: number;
    room?: boolean;
  };
};

/** The uniforms named in the source, whether the program will use them or not. */
function uniformsIn(shaders: { source?: string }[]) {
  const found = new Map<string, number>();
  for (const s of shaders) {
    const text = (s.source ?? "").replace(/\/\*[\s\S]*?\*\/|\/\/[^\n]*/g, "");
    for (const m of text.matchAll(/\buniform\s+(?:(?:lowp|mediump|highp)\s+)?\w+\s+(\w+)\s*(?:\[\s*(\w+)\s*\])?\s*;/g)) {
      // (a size given by a #define: more places than any array here has)
      const size = m[2] === undefined ? 1 : parseInt(m[2]) || 64;
      found.set(m[1], Math.max(size, found.get(m[1]) ?? 0));
    }
  }
  return [...found].map(([name, size]) => ({ name, size }));
}

let installed: Programs | undefined;

export function installLazyPrograms(): Programs {
  if (installed) return installed;
  // The context's own functions, by name: they are called with whatever the engine gives.
  type Fn = (this: WebGL2RenderingContext, ...a: never[]) => unknown;
  const proto = WebGL2RenderingContext.prototype as unknown as Record<string, Fn>;
  const real: Record<string, Fn> = {};
  const call = (gl: WebGL2RenderingContext, name: string, ...a: unknown[]) => real[name].apply(gl, a as never[]);
  const replace = (name: string, f: (gl: WebGL2RenderingContext, a: unknown[]) => unknown) => {
    real[name] = proto[name];
    proto[name] = function (...a) {
      return f(this, a);
    };
  };

  let parallel: boolean | undefined;
  let current: Lazy | null = null;
  let frame = 0;
  let built = 0;
  const building = new Map<Lazy, WebGL2RenderingContext>();
  const tick = () => {
    frame++;
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);

  const start = (gl: WebGL2RenderingContext, p: Lazy) => {
    const l = p.lazy!;
    if (l.state !== "noted") return;
    parallel ??= !!gl.getExtension("KHR_parallel_shader_compile");
    l.state = "building";
    for (const s of l.shaders) call(gl, "compileShader", s);
    call(gl, "linkProgram", p);
    building.set(p, gl);
  };
  /** Waits for it if need be; afterwards it is the program in use, with all it was told. */
  const finish = (gl: WebGL2RenderingContext, p: Lazy) => {
    const l = p.lazy!;
    if (l.state === "ready") return;
    start(gl, p);
    if (!call(gl, "getProgramParameter", p, gl.LINK_STATUS) && !gl.isContextLost()) {
      const why = l.shaders.map((s) => gl.getShaderInfoLog(s) ?? "").join("\n");
      console.error(`A shader program failed: ${gl.getProgramInfoLog(p) ?? ""}\n${why}`.slice(0, 2000));
    }
    l.state = "ready";
    building.delete(p);
    built++;
    for (const [i, binding] of l.bindings) {
      const at = call(gl, "getUniformBlockIndex", p, l.blocks[i]) as number;
      if (at !== gl.INVALID_INDEX) call(gl, "uniformBlockBinding", p, at, binding);
    }
    call(gl, "useProgram", p);
    for (const set of l.uniforms.values()) set();
    l.uniforms.clear();
    l.names = undefined;
    for (const s of l.shaders) s.source = undefined;
    if (current !== p) call(gl, "useProgram", current && current.lazy?.state !== "ready" ? null : current);
  };
  /** The engine's scene.glsl: a thing in the room, or its depth or shadow. */
  const inTheRoom = (p: Lazy) => (p.lazy!.room ??= p.lazy!.shaders.some((s) => /#define (BASE_PASS|MODE_RENDER_DEPTH)\b/.test(s.source ?? "")));
  const isReady = (gl: WebGL2RenderingContext, p: Lazy) => {
    const l = p.lazy!;
    if (l.state === "ready") return true;
    start(gl, p);
    if (!parallel) return true; // (this browser cannot say: it is waited for)
    if (l.asked === frame) return false; // once a frame is enough
    l.asked = frame;
    return !!call(gl, "getProgramParameter", p, COMPLETION_STATUS);
  };
  const waiting = (p: unknown): p is Lazy => !!(p as Lazy | null)?.lazy && (p as Lazy).lazy!.state !== "ready";

  replace("shaderSource", (gl, a) => {
    (a[0] as { source?: string }).source = a[1] as string;
    call(gl, "shaderSource", ...a);
  });
  replace("compileShader", () => {});
  replace("getShaderParameter", (gl, a) => (a[1] === gl.COMPILE_STATUS ? true : call(gl, "getShaderParameter", ...a)));
  replace("attachShader", (gl, a) => {
    const p = a[0] as Lazy;
    p.lazy ??= { state: "noted", shaders: [], blocks: [], bindings: [], uniforms: new Map(), asked: -1 };
    p.lazy.shaders.push(a[1] as WebGLShader);
    call(gl, "attachShader", ...a);
  });
  replace("linkProgram", (gl, a) => {
    if (!waiting(a[0])) call(gl, "linkProgram", ...a);
  });
  replace("deleteProgram", (gl, a) => {
    if (a[0]) building.delete(a[0] as Lazy);
    if (current === a[0]) current = null;
    call(gl, "deleteProgram", ...a);
  });
  replace("getProgramParameter", (gl, a) => {
    const [p, what] = a as [Lazy, number];
    if (waiting(p)) {
      if (what === gl.LINK_STATUS) return true;
      if (what === gl.ACTIVE_UNIFORMS) return (p.lazy!.names ??= uniformsIn(p.lazy!.shaders)).length;
      finish(gl, p);
    }
    return call(gl, "getProgramParameter", ...a);
  });
  replace("getActiveUniform", (gl, a) => {
    const [p, i] = a as [Lazy, number];
    if (waiting(p) && p.lazy!.names) return p.lazy!.names[i];
    return call(gl, "getActiveUniform", ...a);
  });
  replace("getUniformLocation", (gl, a) => {
    const [p, name] = a as [Lazy, string];
    return p?.lazy ? new LazyLocation(p, name) : call(gl, "getUniformLocation", ...a);
  });
  replace("getUniformBlockIndex", (gl, a) => {
    const [p, name] = a as [Lazy, string];
    if (waiting(p)) return p.lazy!.blocks.push(name) - 1;
    return call(gl, "getUniformBlockIndex", ...a);
  });
  replace("uniformBlockBinding", (gl, a) => {
    const [p, i, binding] = a as [Lazy, number, number];
    if (waiting(p)) p.lazy!.bindings.push([i, binding]);
    else call(gl, "uniformBlockBinding", ...a);
  });
  for (const name of ["getAttribLocation", "getActiveAttrib", "getProgramInfoLog", "getActiveUniformBlockName"]) {
    replace(name, (gl, a) => {
      if (waiting(a[0])) finish(gl, a[0]);
      return call(gl, name, ...a);
    });
  }
  replace("useProgram", (gl, a) => {
    current = a[0] as Lazy | null;
    if (!waiting(current)) call(gl, "useProgram", current);
  });

  for (const name of Object.getOwnPropertyNames(proto).filter((n) => /^uniform(Matrix)?\d/.test(n))) {
    replace(name, (gl, a) => {
      const at = a[0];
      if (!(at instanceof LazyLocation)) {
        // (no place, or one of a program that is not ours)
        if (at) call(gl, name, ...a);
        return;
      }
      const set = (rest: unknown[]) => {
        if (at.real === undefined) at.real = call(gl, "getUniformLocation", at.program, at.name) as WebGLUniformLocation | null;
        if (at.real) call(gl, name, at.real, ...rest);
      };
      if (!waiting(at.program)) return set(a.slice(1));
      // Kept for later: a list of numbers is a window into the engine's memory, so copy it.
      const rest = a.slice(1);
      const list = rest.findIndex((x) => ArrayBuffer.isView(x));
      if (list >= 0) {
        const from = (rest[list + 1] as number) ?? 0;
        const count = rest[list + 2] as number | undefined;
        const view = rest[list] as Float32Array;
        rest.splice(list, 3, view.slice(from, count ? from + count : undefined));
      }
      at.program.lazy!.uniforms.set(at, () => set(rest));
    });
  }

  for (const name of ["drawArrays", "drawElements", "drawArraysInstanced", "drawElementsInstanced", "drawRangeElements"]) {
    replace(name, (gl, a) => {
      if (waiting(current)) {
        if (inTheRoom(current) && !isReady(gl, current)) return;
        finish(gl, current);
      }
      call(gl, name, ...a);
    });
  }
  replace("beginTransformFeedback", (gl, a) => {
    if (waiting(current)) finish(gl, current);
    call(gl, "beginTransformFeedback", ...a);
  });

  // Asks the browser about each: a thing that left the room before its program was ready is
  // never drawn again, so nothing else would ask, and the game waited 45 s for it before
  // nearly every level (29 Dec, a whole game in a WebKit window).
  const onTheirWay = () => {
    for (const [p, gl] of building) {
      if (gl.isContextLost() || call(gl, "getProgramParameter", p, COMPLETION_STATUS)) building.delete(p);
    }
    return building.size;
  };
  installed = { building: onTheirWay, built: () => built };
  return installed;
}
