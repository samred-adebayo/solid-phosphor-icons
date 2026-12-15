// Finishes the package after `vp build` has written the compiled dist/esm/:
//   dist/source/  the same modules with types removed and JSX kept, for the
//                 `solid` export condition (the app's own Solid compiler
//                 compiles them, for the client or the server)
//   dist/types/   the declarations
// The preview image in each icon's doc comment is for editors, so it stays in
// the declarations and is removed from both JavaScript builds.
// Then checks that every icon in icons.json has all three files.
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";

import { transformWithOxc } from "vite-plus";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const src = join(root, "src");
const dist = join(root, "dist");

const PREVIEW = /^\/\*\* !\[[^\]]*\]\(data:image\/svg\+xml;base64,[^)]*\) \*\/\n/m;

function files(dir: string, pattern: RegExp): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const file = join(dir, entry.name);
    if (entry.isDirectory()) return files(file, pattern);
    return pattern.test(entry.name) ? [file] : [];
  });
}

rmSync(join(dist, "source"), { recursive: true, force: true });
rmSync(join(dist, "types"), { recursive: true, force: true });

let written = 0;
for (const file of files(src, /\.tsx?$/)) {
  // The Vite plugin runs in Node, so it has no use for a JSX source build.
  if (file === join(src, "vite.ts")) continue;
  const { code } = await transformWithOxc(readFileSync(file, "utf8"), file, {
    jsx: "preserve",
    sourcemap: false,
  });
  // A module that held only types has nothing left to ship.
  if (code.replace(/export\s*\{\s*\};?/, "").trim() === "") continue;
  const out = join(dist, "source", relative(src, file)).replace(/\.ts(x?)$/, ".js$1");
  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(out, code.replace(PREVIEW, ""));
  written += 1;
}

for (const file of files(join(dist, "esm", "icons"), /\.js$/)) {
  writeFileSync(file, readFileSync(file, "utf8").replace(PREVIEW, ""));
}

execFileSync(join(root, "node_modules", ".bin", "tsc"), ["-p", "tsconfig.build.json"], {
  cwd: root,
  stdio: "inherit",
});

const manifest = JSON.parse(readFileSync(join(root, "icons.json"), "utf8")) as {
  icons: string[];
  aliases: Record<string, string>;
};
const names = [...manifest.icons, ...Object.keys(manifest.aliases)];
// The compiled build has no all.js: the bundler points index.js straight at the icons.
const entries = [
  "esm/index.js",
  "esm/lib.js",
  "esm/vite.js",
  "source/index.js",
  "source/all.js",
  "source/lib.js",
  "types/index.d.ts",
  "types/all.d.ts",
  "types/lib.d.ts",
  "types/vite.d.ts",
];
const missing = [
  ...entries,
  ...names.flatMap((name) => [
    `esm/icons/${name}.js`,
    `source/icons/${name}.jsx`,
    `types/icons/${name}.d.ts`,
  ]),
].filter((file) => !existsSync(join(dist, file)));
if (missing.length > 0) {
  console.error(
    `dist is missing ${missing.length} files, for example ${missing.slice(0, 5).join(", ")}`,
  );
  process.exit(1);
}
console.log(
  `dist: ${written} source modules, ${names.length} icon entries with esm, source and types.`,
);
