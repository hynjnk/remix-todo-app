import { cloudflare } from "@cloudflare/vite-plugin";
import { reactRouter } from "@react-router/dev/vite";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "vite";

const isVisualTest = process.env.VISUAL_TEST === "1";

export default defineConfig({
  plugins: [
    cloudflare({
      configPath: isVisualTest ? "wrangler.visual.toml" : "wrangler.dev.toml",
      persistState: isVisualTest
        ? { path: ".wrangler/visual-state" }
        : undefined,
      viteEnvironment: { name: "ssr" },
    }),
    tailwindcss(),
    reactRouter(),
  ],
  resolve: {
    tsconfigPaths: true,
  },
  optimizeDeps: {
    entries: ["./app/entry.client.tsx", "./app/routes/**/*.tsx"],
  },
});
