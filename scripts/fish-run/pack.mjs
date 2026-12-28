#!/usr/bin/env node
/*
 * Turns a Fish Run web build into the files the site serves, and one tarball for the
 * GitHub release "fish-run-web" (big files never enter git).
 *
 *   node scripts/fish-run/pack.mjs <fish-run>/build/web 2026-12-28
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
 * Since 28 Dec 2026 (second build) the game comes in two steps: index.pck starts it, and
 * the game itself fetches rooms.pck and film/*.ogv while people play. Those are copied as
 * they are; FishRunPlayer.tsx points the game at the versioned folder.
 */
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { copyFileSync, cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { gzipSync } from "node:zlib";
import { join } from "node:path";
import { tmpdir } from "node:os";

const [src, version] = process.argv.slice(2);
if (!src || !/^[\w.-]+$/.test(version ?? "")) {
  console.error("usage: pack.mjs <web build folder> <version>");
  process.exit(1);
}
const PART = 16 * 1024 * 1024;
const root = mkdtempSync(join(tmpdir(), "fish-run-web-"));
const out = join(root, version);
mkdirSync(out);

for (const f of ["index.js", "index.audio.worklet.js", "index.audio.position.worklet.js"]) {
  copyFileSync(join(src, f), join(out, f));
}
const wasm = readFileSync(join(src, "index.wasm"));
const wasmPacked = gzipSync(wasm, { level: 9 });
writeFileSync(join(out, "engine.bin"), wasmPacked);

const pack = readFileSync(join(src, "index.pck"));
const parts = Math.ceil(pack.length / PART);
for (let i = 0; i < parts; i++) {
  writeFileSync(join(out, `data-${String(i).padStart(2, "0")}.bin`), pack.subarray(i * PART, (i + 1) * PART));
}

let laterBytes = 0;
if (existsSync(join(src, "rooms.pck"))) {
  copyFileSync(join(src, "rooms.pck"), join(out, "rooms.pck"));
  cpSync(join(src, "film"), join(out, "film"), { recursive: true });
  laterBytes = statSync(join(out, "rooms.pck")).size;
  for (const f of readdirSync(join(out, "film"))) laterBytes += statSync(join(out, "film", f)).size;
}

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
      parts,
      packBytes: pack.length,
      wasmBytes: wasm.length,
      wasmPackedBytes: wasmPacked.length,
      laterBytes,
    },
    null,
    2,
  ) + "\n",
);
console.log(`gh release upload fish-run-web ${tar}`);
