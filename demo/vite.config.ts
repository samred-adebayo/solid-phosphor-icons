import { defineConfig, lazyPlugins } from "vite-plus";

export default defineConfig({
  plugins: lazyPlugins(async () => {
    const [{ default: solid }, { default: phosphorIcons }] = await Promise.all([
      import("@solidjs/vite-plugin"),
      import("solid-phosphor-icons/vite"),
    ]);
    // phosphorIcons() first: it rewrites the short import before Solid compiles the file.
    return [phosphorIcons(), solid()];
  }),
  server: { port: 3000 },
  build: { target: "esnext" },
  test: {
    include: ["test/**/*.test.ts"],
    environment: "node",
    globals: false,
  },
});
