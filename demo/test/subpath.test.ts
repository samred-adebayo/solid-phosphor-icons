// Proves the point of per-icon exports: an app that imports one icon by its
// subpath loads that icon's module and nothing else from the package, in the
// dev server (where Solid packages are served unbundled), in a production
// build, and when rendering on the server.
import { realpathSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";

import solid from "@solidjs/vite-plugin";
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

const config = (ssr: boolean): InlineConfig => ({
  root: demo,
  configFile: false,
  logLevel: "silent",
  plugins: [solid({ ssr })],
});

let server: ViteDevServer | undefined;
afterEach(async () => {
  await server?.close();
  server = undefined;
});

describe("importing solid-phosphor-icons/icons/acorn", () => {
  test("the dev server loads one icon module, from the JSX source build", async () => {
    server = await createServer({
      ...config(false),
      appType: "custom",
      server: { middlewareMode: true, ws: false },
      optimizeDeps: { noDiscovery: true },
    });

    // Follow every import from the entry, as a browser would.
    const files = new Set<string | null>();
    const seen = new Set<string>();
    const visit = async (url: string): Promise<void> => {
      if (seen.has(url)) return;
      seen.add(url);
      await server!.transformRequest(url);
      const module = await server!.moduleGraph.getModuleByUrl(url);
      if (!module) return;
      files.add(module.file);
      await Promise.all([...module.importedModules].map((imported) => visit(imported.url)));
    };
    await visit("/test/fixture/one-icon.tsx");

    expect(seen.size).toBeGreaterThan(3);
    expect(fromPackage(files)).toEqual([
      "source/IconBase.jsx",
      "source/context.js",
      "source/icons/acorn.jsx",
    ]);
  });

  test("a production build bundles one icon module", async () => {
    const output = await build({
      ...config(false),
      build: {
        write: false,
        minify: false,
        rolldownOptions: { input: join(demo, "test/fixture/one-icon.tsx") },
      },
    });
    const chunks = (Array.isArray(output) ? output : [output]).flatMap((result) =>
      "output" in result ? result.output.filter((file) => file.type === "chunk") : [],
    );

    expect(chunks.length).toBeGreaterThan(0);
    expect(fromPackage(chunks.flatMap((chunk) => chunk.moduleIds))).toEqual([
      "source/IconBase.jsx",
      "source/context.js",
      "source/icons/acorn.jsx",
    ]);
  });

  test("the icon renders to a string on the server", async () => {
    server = await createServer({
      ...config(true),
      appType: "custom",
      server: { middlewareMode: true, ws: false },
    });
    const { html } = (await server.ssrLoadModule("/test/fixture/server.tsx")) as { html: string };

    expect(html).toMatch(/^<svg[^>]* viewBox="0 0 256 256"/);
    expect(html).toContain('width="32"');
    expect(html).toContain('class="icon"');
    expect(html).toMatch(/<title[^>]*>Acorn<\/title>/);
    expect(html).toContain('opacity="0.2"');
    expect(html).not.toMatch(/ (weight|size|alt)=/);
  });
});
