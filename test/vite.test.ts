import { icons as catalog } from "@phosphor-icons/core";
import { describe, expect, test } from "vite-plus/test";

import manifest from "../icons.json" with { type: "json" };
import * as lib from "../src/lib.js";
import phosphorIcons, { pathOf, rewriteIconImports } from "../src/vite.js";

describe("pathOf", () => {
  test("finds the file of every icon and every renamed icon", () => {
    for (const icon of catalog) {
      expect(pathOf(`${icon.pascal_name}Icon`)).toBe(`solid-phosphor-icons/icons/${icon.name}`);
      if ("alias" in icon) {
        expect(pathOf(`${icon.alias.pascal_name}Icon`)).toBe(
          `solid-phosphor-icons/icons/${icon.alias.name}`,
        );
      }
    }
    expect(manifest.icons).toContain("arrow-u-up-left");
    expect(pathOf("ArrowUUpLeftIcon")).toBe("solid-phosphor-icons/icons/arrow-u-up-left");
  });

  test("sends everything that is not an icon to lib", () => {
    for (const name of [...Object.keys(lib), "Icon", "PhosphorIcon", "IconProps", "IconWeight"]) {
      expect(pathOf(name)).toBe("solid-phosphor-icons/lib");
    }
  });
});

describe("rewriteIconImports", () => {
  test("splits one import into one per icon", () => {
    expect(
      rewriteIconImports(`import { HeartIcon, HorseIcon } from "solid-phosphor-icons";\n`),
    ).toBe(
      `import { HeartIcon } from "solid-phosphor-icons/icons/heart"; ` +
        `import { HorseIcon } from "solid-phosphor-icons/icons/horse";\n`,
    );
  });

  test("groups the base component, the context and types under lib", () => {
    expect(
      rewriteIconImports(
        `import { IconContext, HeartIcon, IconBase, type Icon } from 'solid-phosphor-icons'`,
      ),
    ).toBe(
      `import { IconContext, IconBase, type Icon } from "solid-phosphor-icons/lib"; ` +
        `import { HeartIcon } from "solid-phosphor-icons/icons/heart";`,
    );
  });

  test("keeps aliases", () => {
    expect(rewriteIconImports(`import { HeartIcon as Heart } from "solid-phosphor-icons";`)).toBe(
      `import { HeartIcon as Heart } from "solid-phosphor-icons/icons/heart";`,
    );
  });

  test("rewrites re-exports", () => {
    expect(
      rewriteIconImports(`export { HeartIcon, IconContext } from "solid-phosphor-icons";`),
    ).toBe(
      `export { HeartIcon } from "solid-phosphor-icons/icons/heart"; ` +
        `export { IconContext } from "solid-phosphor-icons/lib";`,
    );
  });

  test("keeps every line where it was", () => {
    const code = [
      `import { render } from "@solidjs/web";`,
      `import {`,
      `  HeartIcon, // a comment`,
      `  HorseIcon,`,
      `} from "solid-phosphor-icons";`,
      `const marker = 1;`,
    ].join("\n");
    const rewritten = rewriteIconImports(code)!;
    expect(rewritten.split("\n")).toHaveLength(code.split("\n").length);
    expect(rewritten.split("\n")[5]).toBe(`const marker = 1;`);
    expect(rewritten).toContain(`import { HeartIcon } from "solid-phosphor-icons/icons/heart";`);
    expect(rewritten).toContain(`import { HorseIcon } from "solid-phosphor-icons/icons/horse";`);
    expect(rewritten).not.toContain("a comment");
  });

  test("rewrites several statements, also after a semicolon", () => {
    const rewritten = rewriteIconImports(
      `import { HeartIcon } from "solid-phosphor-icons";import { CubeIcon } from "solid-phosphor-icons";`,
    );
    expect(rewritten).toBe(
      `import { HeartIcon } from "solid-phosphor-icons/icons/heart";` +
        `import { CubeIcon } from "solid-phosphor-icons/icons/cube";`,
    );
  });

  test.each([
    [`import type { Icon } from "solid-phosphor-icons";`],
    [`import * as icons from "solid-phosphor-icons";`],
    [`export * from "solid-phosphor-icons";`],
    [`const icons = await import("solid-phosphor-icons");`],
    [`import { HeartIcon } from "solid-phosphor-icons/icons/heart";`],
    [`import { HeartIcon } from "other-solid-phosphor-icons";`],
    [`// import { HeartIcon } from "solid-phosphor-icons";`],
    [`import { render } from "@solidjs/web";`],
  ])("leaves %s alone", (code) => {
    expect(rewriteIconImports(code)).toBeUndefined();
  });
});

describe("the plugin", () => {
  const plugin = phosphorIcons();

  test("runs before other plugins, on script files only", () => {
    const code = `import { HeartIcon } from "solid-phosphor-icons";`;
    expect(plugin.enforce).toBe("pre");
    expect(plugin.transform(code, "/app/src/App.tsx")).toEqual({
      code: `import { HeartIcon } from "solid-phosphor-icons/icons/heart";`,
      map: null,
    });
    expect(plugin.transform(code, "/app/src/App.jsx?v=1")?.code).toContain("icons/heart");
    expect(plugin.transform(code, "/app/src/notes.md")).toBeUndefined();
    expect(plugin.transform(`const x = 1;`, "/app/src/App.tsx")).toBeUndefined();
  });
});
