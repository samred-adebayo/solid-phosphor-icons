// Proves that an app loads only the icons it uses, against the built package:
// - by subpath, in the dev server (where Solid packages are served unbundled),
//   in a production build, and when rendering on the server;
// - by the short import from the package root, in the dev server with the
//   package's Vite plugin, and in a production build without it.
import { realpathSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";

import solid from "@solidjs/vite-plugin";
import phosphorIcons from "solid-phosphor-icons/vite";
import { build, createServer } from "vite-plus";
import type { InlineConfig, ViteDevServer } from "vite-plus";
import { afterEach, describe, expect, test } from "vite-plus/test";

const demo = join(dirname(fileURLToPath(import.meta.url)), "..");
// The workspace links the package, so its files resolve to the repository root.
const packageDist = join(realpathSync(join(demo, "node_modules", "solid-phosphor-icons")), "dist");

/** The files of the package among `files`, relative to its dist/. */
function fromPackage(files: Iterable<string | null>): string[] {
  return [...files]
    .filter((file): file is string => file !== null)
    .map((file) => relative(packageDist, file.replace(/\?.*$/, "")))
    .filter((file) => !file.startsWith(".."))
    .sort();
}

const config = (ssr: boolean, rewrite = false): InlineConfig => ({
  root: demo,
  configFile: false,
  logLevel: "silent",
  plugins: [...(rewrite ? [phosphorIcons()] : []), solid({ ssr })],
});

/** The files a browser would load from the dev server for `entry`, by following every import. */
async function loadedInDev(devServer: ViteDevServer, entry: string): Promise<string[]> {
  const files = new Set<string | null>();
  const seen = new Set<string>();
  const visit = async (url: string): Promise<void> => {
    if (seen.has(url)) return;
    seen.add(url);
    await devServer.transformRequest(url);
    const module = await devServer.moduleGraph.getModuleByUrl(url);
    if (!module) return;
    files.add(module.file);
    await Promise.all([...module.importedModules].map((imported) => visit(imported.url)));
  };
  await visit(entry);
  expect(seen.size).toBeGreaterThan(3);
  return fromPackage(files);
}

/** The package's modules that end up in a production build of `entry`. */
async function bundled(entry: string, rewrite = false): Promise<string[]> {
  const output = await build({
    ...config(false, rewrite),
    build: {
      write: false,
      minify: false,
      rolldownOptions: { input: join(demo, entry) },
    },
  });
  const chunks = (Array.isArray(output) ? output : [output]).flatMap((result) =>
    "output" in result ? result.output.filter((file) => file.type === "chunk") : [],
  );
  expect(chunks.length).toBeGreaterThan(0);
  return fromPackage(
    chunks.flatMap((chunk) =>
      Object.entries(chunk.modules)
        .filter(([, module]) => module.renderedLength > 0)
        .map(([id]) => id),
    ),
  );
}

const devServer = (ssr: boolean, rewrite = false) =>
  createServer({
    ...config(ssr, rewrite),
    appType: "custom",
    server: { middlewareMode: true, ws: false },
    optimizeDeps: { noDiscovery: true },
  });

let server: ViteDevServer | undefined;
afterEach(async () => {
  await server?.close();
  server = undefined;
});

describe("importing solid-phosphor-icons/icons/acorn", () => {
  test("the dev server loads one icon module, from the JSX source build", async () => {
    server = await devServer(false);
    expect(await loadedInDev(server, "/test/fixture/one-icon.tsx")).toEqual([
      "source/IconBase.jsx",
      "source/context.js",
      "source/icons/acorn.jsx",
    ]);
  });

  test("a production build bundles one icon module", async () => {
    expect(await bundled("test/fixture/one-icon.tsx")).toEqual([
      "source/IconBase.jsx",
      "source/context.js",
      "source/icons/acorn.jsx",
    ]);
  });

  test("the icon renders to a string on the server", async () => {
    server = await devServer(true);
    const { html } = (await server.ssrLoadModule("/test/fixture/server.tsx")) as { html: string };

    expect(html).toMatch(/^<svg[^>]* viewBox="0 0 256 256"/);
    expect(html).toContain('width="32"');
    expect(html).toContain('class="icon"');
    expect(html).toMatch(/<title[^>]*>Acorn<\/title>/);
    expect(html).toContain('opacity="0.2"');
    expect(html).not.toMatch(/ (weight|size|alt)=/);
  });
});

describe('importing { AcornIcon, IconContext } from "solid-phosphor-icons"', () => {
  test("with the Vite plugin, the dev server loads one icon module", async () => {
    server = await devServer(false, true);
    expect(await loadedInDev(server, "/test/fixture/short-import.tsx")).toEqual([
      "source/IconBase.jsx",
      "source/context.js",
      "source/icons/acorn.jsx",
      "source/lib.js",
    ]);
  });

  test("without the plugin, a production build still bundles one icon module", async () => {
    expect(await bundled("test/fixture/short-import.tsx")).toEqual([
      "source/IconBase.jsx",
      "source/context.js",
      "source/icons/acorn.jsx",
    ]);
  });

  test("without the plugin, the dev server loads every icon", async () => {
    server = await devServer(false);
    const loaded = await loadedInDev(server, "/test/fixture/short-import.tsx");
    expect(loaded.filter((file) => file.startsWith("source/icons/")).length).toBeGreaterThan(1500);
  });
});
