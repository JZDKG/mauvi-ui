import { createRequire } from "node:module";
import { resolve } from "node:path";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

// Library build for npm publishing. The showcase site keeps using vite.config.ts.
export default defineConfig({
  plugins: [react()],
  // Use the universal character decoder. The browser entry touches document on import.
  resolve: {
    alias: {
      "decode-named-character-reference": createRequire(import.meta.url).resolve("decode-named-character-reference"),
    },
  },
  build: {
    outDir: "dist-lib",
    emptyOutDir: true,
    copyPublicDir: false,
    sourcemap: false,
    lib: {
      entry: resolve(__dirname, "src/index.ts"),
      name: "MauviUI",
      formats: ["es", "cjs"],
      fileName: (format) => (format === "es" ? "index.js" : "index.cjs"),
    },
    rollupOptions: {
      external: [
        "react",
        "react-dom",
        "react/jsx-runtime",
        "react-dom/client",
        "motion",
        "motion/react",
      ],
      output: {
        globals: {
          react: "React",
          "react-dom": "ReactDOM",
          "react/jsx-runtime": "jsxRuntime",
          motion: "Motion",
          "motion/react": "MotionReact",
        },
      },
    },
  },
});
