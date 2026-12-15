import { defineConfig, lazyPlugins } from "vite-plus";

export default defineConfig({
  plugins: lazyPlugins(async () => {
    const { default: solid } = await import("@solidjs/vite-plugin");
    return [solid()];
  }),
  server: { port: 3000 },
  build: { target: "esnext" },
  test: {
    include: ["test/**/*.test.ts"],
    environment: "node",
    globals: false,
  },
});
