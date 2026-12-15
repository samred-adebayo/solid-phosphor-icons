import { readdirSync } from "node:fs";

import solidV2 from "eslint-plugin-solid/configs/v2";
import { defineConfig, lazyPlugins } from "vite-plus";

// One entry per generated icon, so each icon is its own module in dist/esm.
// Empty until `vp run generate` has written src/icons/.
function iconEntries(): Record<string, string> {
  let files: string[] = [];
  try {
    files = readdirSync(new URL("./src/icons", import.meta.url));
  } catch {
    // Not generated yet.
  }
  return Object.fromEntries(
    files.map((file) => [`icons/${file.replace(/\.tsx$/, "")}`, `src/icons/${file}`]),
  );
}

export default defineConfig({
  // Lazy so lint/fmt/check don't load the plugin packages.
  plugins: lazyPlugins(async () => {
    const { default: solid } = await import("@solidjs/vite-plugin");
    return [solid()];
  }),

  // The compiled build (the `default` export condition). `scripts/build-dist.ts`
  // adds the JSX source build (the `solid` condition) and the types.
  build: {
    target: "esnext",
    outDir: "dist/esm",
    minify: false,
    lib: {
      entry: {
        index: "src/index.ts",
        lib: "src/lib.ts",
        vite: "src/vite.ts",
        ...iconEntries(),
      },
      formats: ["es"],
    },
    rolldownOptions: {
      external: [/^solid-js($|\/)/, /^@solidjs\/web($|\/)/],
      output: {
        preserveModules: true,
        preserveModulesRoot: "src",
        entryFileNames: "[name].js",
      },
    },
  },

  test: {
    include: ["test/**/*.test.{ts,tsx}"],
    environment: "jsdom",
    globals: false,
    setupFiles: ["./vitest-setup.ts"],
    isolate: false,
  },

  // fmt, lint and staged cover the whole workspace, demo included.
  fmt: {
    ignorePatterns: ["**/dist/**", "src/icons/**", "src/all.ts", "icons.json"],
  },
  lint: {
    ignorePatterns: ["**/dist/**", "src/icons/**", "src/all.ts"],
    jsPlugins: ["eslint-plugin-solid", { name: "vite-plus", specifier: "vite-plus/oxlint-plugin" }],
    settings: solidV2.settings,
    rules: { "vite-plus/prefer-vite-plus-imports": "error" },
    options: { typeAware: true, typeCheck: true },
    overrides: [
      {
        files: ["src/**", "test/**", "demo/**"],
        rules: solidV2.rules,
      },
      {
        // False positive on testing-library's `const { getByRole } = render(...)`.
        files: ["**/*.test.tsx", "**/*.test.ts"],
        rules: { "typescript/unbound-method": "off" },
      },
    ],
  },
  staged: {
    "*": "vp check --fix",
  },
});
