// Reads the SVGs of @phosphor-icons/core, the reference the tests compare against.
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import type { IconWeight } from "../src/index.js";

export const WEIGHTS: IconWeight[] = ["thin", "light", "regular", "bold", "fill", "duotone"];

// core's entry file is <package>/dist/index.umd.js.
const coreDir = join(dirname(createRequire(import.meta.url).resolve("@phosphor-icons/core")), "..");

/** The version of @phosphor-icons/core that is installed. */
export const coreVersion = (
  JSON.parse(readFileSync(join(coreDir, "package.json"), "utf8")) as { version: string }
).version;

/** The repository root. */
export const root = join(dirname(fileURLToPath(import.meta.url)), "..");

export interface CorePath {
  d: string | null;
  opacity: string | null;
}

/** The paths of one icon in one weight, as core ships them. */
export function corePaths(name: string, weight: IconWeight): CorePath[] {
  const file = weight === "regular" ? `${name}.svg` : `${name}-${weight}.svg`;
  const svg = readFileSync(join(coreDir, "assets", weight, file), "utf8");
  const document = new DOMParser().parseFromString(svg, "image/svg+xml");
  return [...document.querySelectorAll("path")].map((path) => ({
    d: path.getAttribute("d"),
    opacity: path.getAttribute("opacity"),
  }));
}

export function renderedPaths(svg: Element): CorePath[] {
  return [...svg.querySelectorAll("path")].map((path) => ({
    d: path.getAttribute("d"),
    opacity: path.getAttribute("opacity"),
  }));
}
