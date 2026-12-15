// A Vite plugin that turns
//   import { HeartIcon, HorseIcon, IconContext } from "solid-phosphor-icons";
// into one import per icon, so the dev server loads the icons a file uses and
// not all of them. It has no dependencies and imports nothing from Vite.

const PACKAGE = "solid-phosphor-icons";

/** Exports of `solid-phosphor-icons/lib`. Every other export is an icon. */
const LIB = new Set([
  "Icon",
  "IconBase",
  "IconBaseProps",
  "IconContext",
  "IconProps",
  "IconWeight",
  "IconWeights",
  "PhosphorIcon",
]);

// A whole `import { ... } from "solid-phosphor-icons"` or `export { ... } from`
// statement that starts a line or follows a semicolon. `import type { ... }`,
// `import * as`, `export *` and `import()` do not match and are left alone.
const STATEMENT =
  /(?<=^|[\n;])([ \t]*)(import|export)\s*\{([^{}]*)\}\s*from\s*(["'])solid-phosphor-icons\4[ \t]*;?/g;
const SPECIFIER = /^(type\s+)?([A-Za-z_$][\w$]*)(?:\s+as\s+([A-Za-z_$][\w$]*))?$/;
const COMMENT = /\/\*[\s\S]*?\*\/|\/\/[^\n]*/g;

/** The path an export of the package root lives at: `HeartIcon` is in `icons/heart`. */
export function pathOf(name: string): string {
  if (LIB.has(name) || !name.endsWith("Icon")) return `${PACKAGE}/lib`;
  const file = name
    .slice(0, -"Icon".length)
    .replace(/[A-Z]/g, (letter, index: number) => (index ? "-" : "") + letter.toLowerCase());
  return `${PACKAGE}/icons/${file}`;
}

/**
 * Rewrites the named imports and re-exports of `solid-phosphor-icons` in
 * `code`. Returns `undefined` when there is nothing to rewrite. Line numbers
 * are kept, so source maps stay right to the line.
 */
export function rewriteIconImports(code: string): string | undefined {
  if (!code.includes(PACKAGE)) return undefined;
  let changed = false;
  const result = code.replace(
    STATEMENT,
    (statement: string, indent: string, keyword: string, body: string) => {
      const byPath = new Map<string, string[]>();
      for (const part of body.replace(COMMENT, "").split(",")) {
        const text = part.trim();
        if (text === "") continue;
        const specifier = SPECIFIER.exec(text);
        // Something this plugin does not understand: leave the statement as it is.
        if (!specifier) return statement;
        const [, type = "", name = "", alias] = specifier;
        const path = pathOf(name);
        const names = byPath.get(path) ?? [];
        names.push(`${type ? "type " : ""}${name}${alias ? ` as ${alias}` : ""}`);
        byPath.set(path, names);
      }
      changed = true;
      const statements = [...byPath]
        .map(([path, names]) => `${keyword} { ${names.join(", ")} } from "${path}";`)
        .join(" ");
      const lines = statement.split("\n").length - 1;
      return indent + statements + "\n".repeat(lines);
    },
  );
  return changed ? result : undefined;
}

/** The shape of the plugin. It is a valid Vite, Rolldown and Rollup plugin. */
export interface PhosphorIconsPlugin {
  name: string;
  enforce: "pre";
  transform(code: string, id: string): { code: string; map: null } | undefined;
}

/**
 * Put it before Solid's plugin:
 *
 * ```ts
 * import phosphorIcons from "solid-phosphor-icons/vite";
 *
 * export default defineConfig({ plugins: [phosphorIcons(), solid()] });
 * ```
 */
export default function phosphorIcons(): PhosphorIconsPlugin {
  return {
    name: PACKAGE,
    enforce: "pre",
    transform(code, id) {
      if (!/\.[cm]?[jt]sx?(?:\?|$)/.test(id)) return undefined;
      const rewritten = rewriteIconImports(code);
      return rewritten === undefined ? undefined : { code: rewritten, map: null };
    },
  };
}
