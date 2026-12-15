import { readdirSync } from "node:fs";
import { join } from "node:path";

import { render } from "@solidjs/testing-library";
import { icons as catalog } from "@phosphor-icons/core";
import { describe, expect, test } from "vite-plus/test";

import manifest from "../icons.json" with { type: "json" };
import type { Icon } from "../src/index.js";
import { corePaths, coreVersion, renderedPaths, root, WEIGHTS } from "./core.js";

// Loaded on demand, so the sample below compiles only the icons it renders.
const modules = import.meta.glob<Record<string, Icon>>("../src/icons/*.tsx");

const pascal = Object.fromEntries(catalog.map((icon) => [icon.name, `${icon.pascal_name}Icon`]));

async function load(name: string, exportName = pascal[name]): Promise<Icon> {
  const module = await modules[`../src/icons/${name}.tsx`]?.();
  const icon = module?.[exportName ?? ""];
  if (!icon) throw new Error(`src/icons/${name}.tsx does not export ${exportName}`);
  return icon;
}

// Every 40th icon, plus icons whose weights have several paths, plus the three
// whose names are JavaScript globals.
const sample = [
  ...new Set([
    ...manifest.icons.filter((_, index) => index % 40 === 0),
    "gear",
    "seal-check",
    "heart",
    "horse",
    "file",
    "function",
    "infinity",
  ]),
];

describe("generated icons", () => {
  test("there is one module per icon in @phosphor-icons/core", () => {
    const names = catalog.map((icon) => icon.name).sort();
    expect(manifest.icons).toEqual(names);
    const files = readdirSync(join(root, "src", "icons")).sort();
    const expected = [...names, ...Object.keys(manifest.aliases)].map((name) => `${name}.tsx`);
    expect(files).toEqual(expected.sort());
  });

  test("icons.json records the installed core version", () => {
    expect(manifest.core).toBe(coreVersion);
  });

  describe.each(sample)("%s", (name) => {
    test.each(WEIGHTS)("%s matches the core SVG", async (weight) => {
      const Component = await load(name);
      const { container } = render(() => <Component weight={weight} />);
      const svg = container.querySelector("svg")!;
      const expected = corePaths(name, weight);
      expect(expected.length).toBeGreaterThan(0);
      expect(renderedPaths(svg)).toEqual(expected);
    });
  });

  test("a renamed icon is still importable by its old name", async () => {
    expect(manifest.aliases).toMatchObject({
      activity: "pulse",
      "file-search": "file-magnifying-glass",
    });
    const Activity = await load("activity", "ActivityIcon");
    const Pulse = await load("pulse");
    expect(Activity).toBe(Pulse);
  });
});
