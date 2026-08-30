import { defineConfig } from "vite";
import { resolve } from "node:path";

export default defineConfig({
  publicDir: "public",
  build: {
    outDir: "dist",
    emptyOutDir: true,
    rollupOptions: {
      input: {
        sidebar: resolve(__dirname, "src/extension/sidebar.html"),
        "test-pages/index": resolve(__dirname, "src/test-pages/index.html"),
        background: resolve(__dirname, "src/extension/background.ts"),
        "content-script": resolve(__dirname, "src/extension/content-script.ts")
      },
      output: {
        entryFileNames: "[name].js",
        chunkFileNames: "assets/[name]-[hash].js",
        assetFileNames: "assets/[name]-[hash][extname]"
      }
    }
  }
});
