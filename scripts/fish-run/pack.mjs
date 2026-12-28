#!/usr/bin/env node
/*
 * Turns a Fish Run web build into the files the site serves, and one tarball for the
 * GitHub release "fish-run-web" (big files never enter git).
 *
 *   node scripts/fish-run/pack.mjs <fish-run>/build <films folder> <music folder> 2026-12-28
 *   gh release upload fish-run-web /tmp/.../fish-run-web-2026-12-28.tar   (it prints the line)
 *
 * It writes src/content/fish-run-web.json; commit that and push, and the Amplify build
 * fetches the tarball (fetch.mjs). Only pack a build that passed the privacy check in the
 * game's repo (docs/quality/privacy-check.md). A new build needs a new version name: its
 * files are cached by browsers for a year.
 *
 * Why parts: the data is one 340 MB file. In 16 MB parts a dropped connection costs one
 * part, and browsers will keep the parts in their cache. The engine is gzipped here
 * because the host does not compress files over 10 MB.
 *
 * The game comes in two steps: index.pck starts it, and the game itself fetches room/*.pck
 * while people play. There are two packs of it, build/web for computers and build/web-phone
 * for phones' browsers (the same scripts, smaller textures); the engine is the same. The
 * films folder has the game's films as .mp4 (tools/film/make_mp4.sh there): the page plays
 * them, not the engine. FishRunPlayer.tsx points the game at the versioned folder.
 */
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { copyFileSync, cpSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { gzipSync } from "node:zlib";
import { join } from "node:path";
import { tmpdir } from "node:os";

const [build, films, music, version] = process.argv.slice(2);
if (!build || !films || !music || !/^[\w.-]+$/.test(version ?? "")) {
  console.error("usage: pack.mjs <game build folder> <films folder> <music folder> <version>");
  process.exit(1);
}
const PART = 16 * 1024 * 1024;
const root = mkdtempSync(join(tmpdir(), "fish-run-web-"));
const out = join(root, version);
mkdirSync(out);
const src = join(build, "web");

for (const f of ["index.js", "index.audio.worklet.js", "index.audio.position.worklet.js"]) {
  copyFileSync(join(src, f), join(out, f));
}
const wasm = readFileSync(join(src, "index.wasm"));
const wasmPacked = gzipSync(wasm, { level: 9 });
writeFileSync(join(out, "engine.bin"), wasmPacked);

const sizes = (dir) => readdirSync(dir).reduce((n, f) => n + statSync(join(dir, f)).size, 0);
cpSync(films, join(out, "film"), { recursive: true, filter: (f) => f === films || f.endsWith(".mp4") });
const filmBytes = sizes(join(out, "film"));
// Phones: the page plays the music too (tools/audio/make_m4a.sh in the game's repository).
cpSync(music, join(out, "music"), { recursive: true, filter: (f) => f === music || f.endsWith(".m4a") });

function onePack(from, kind) {
  const to = join(out, kind);
  mkdirSync(to);
  if (!readFileSync(join(from, "index.wasm")).equals(wasm)) throw new Error(`${from}: another engine`);
  const pack = readFileSync(join(from, "index.pck"));
  const parts = Math.ceil(pack.length / PART);
  for (let i = 0; i < parts; i++) {
    writeFileSync(join(to, `data-${String(i).padStart(2, "0")}.bin`), pack.subarray(i * PART, (i + 1) * PART));
  }
  cpSync(join(from, "room"), join(to, "room"), { recursive: true });
  return { parts, packBytes: pack.length, laterBytes: sizes(join(to, "room")) + filmBytes };
}
const computer = onePack(src, "computer");
const phone = onePack(join(build, "web-phone"), "phone");

const name = `fish-run-web-${version}.tar`;
const tar = join(root, name);
execFileSync("tar", ["-cf", tar, "-C", root, version], { env: { ...process.env, COPYFILE_DISABLE: "1" } });
const sha256 = createHash("sha256").update(readFileSync(tar)).digest("hex");
writeFileSync(
  "src/content/fish-run-web.json",
  JSON.stringify(
    {
      version,
      url: `https://github.com/qianhaopower/hao-qian-advisory/releases/download/fish-run-web/${name}`,
      sha256,
      wasmBytes: wasm.length,
      wasmPackedBytes: wasmPacked.length,
      computer,
      phone,
    },
    null,
    2,
  ) + "\n",
);
console.log(`gh release upload fish-run-web ${tar}`);
