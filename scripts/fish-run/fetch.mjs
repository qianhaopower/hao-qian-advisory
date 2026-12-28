#!/usr/bin/env node
/*
 * Puts the Fish Run web build into public/fish-run/web/<version>/ (gitignored) before
 * `next build`: npm runs it by itself ("prebuild"). Downloads the tarball named in
 * src/content/fish-run-web.json from the repo's GitHub release and checks its SHA-256.
 * The phone test build (src/content/fish-run-phone-test.json, served to the unlinked page
 * /fish-run/phone-test) comes the same way, beside it.
 * A failed download fails the build, so the site that is live stays up as it was.
 */
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, readdirSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const root = "public/fish-run/web";
const builds = ["fish-run-web", "fish-run-phone-test"].map((name) =>
  JSON.parse(readFileSync(`src/content/${name}.json`, "utf8")),
);

// Only the versions named there are served.
mkdirSync(root, { recursive: true });
for (const name of readdirSync(root)) {
  if (!builds.some((b) => b.version === name)) rmSync(join(root, name), { recursive: true, force: true });
}
for (const build of builds) await get(build);

async function get({ version, url, sha256 }) {
  const dir = join(root, version);
  const stamp = join(dir, "sha256.txt");
  if (existsSync(stamp) && readFileSync(stamp, "utf8") === sha256) {
    console.log(`Fish Run ${version}: already here`);
    return;
  }

  let data;
  for (let attempt = 1; ; attempt++) {
    try {
      const res = await fetch(url);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      data = Buffer.from(await res.arrayBuffer());
      break;
    } catch (err) {
      console.log(`Fish Run ${version}: download failed (${err.message}), attempt ${attempt} of 4`);
      if (attempt === 4) throw err;
      await new Promise((r) => setTimeout(r, attempt * 4000));
    }
  }
  if (createHash("sha256").update(data).digest("hex") !== sha256) {
    throw new Error("Fish Run: the downloaded file is not the one that was packed (SHA-256 differs)");
  }
  rmSync(dir, { recursive: true, force: true });
  const tar = join(root, "download.tar");
  const tmp = join(root, "unpacking");
  mkdirSync(tmp);
  writeFileSync(tar, data);
  execFileSync("tar", ["-xf", tar, "-C", tmp]);
  rmSync(tar);
  renameSync(join(tmp, version), dir);
  rmSync(tmp, { recursive: true });
  writeFileSync(stamp, sha256);
  console.log(`Fish Run ${version}: ${(data.length / 1e6).toFixed(0)} MB in ${dir}`);
}
