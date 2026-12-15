import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import vue from "@vitejs/plugin-vue";
import path from "path";

export default defineConfig({
  plugins: [react(), vue()],
  build: {
    // Pinned so the published output's syntax level is a guarantee rather than
    // an accident of the toolchain's default, which the README documents.
    target: "es2020",
    lib: {
      entry: {
        index: path.resolve(__dirname, "src/index.ts"),
        "react/index": path.resolve(__dirname, "src/react/index.ts"),
        "vue/index": path.resolve(__dirname, "src/vue/index.ts"),
      },
      formats: ["es"],
    },
    rollupOptions: {
      external: ["react", "react-dom", "react/jsx-runtime", "vue"],
      output: {
        assetFileNames: "[name][extname]",
        preserveModules: false,
      },
    },
    sourcemap: false,
    minify: false,
    emptyOutDir: true,
  },
  test: {
    coverage: {
      provider: "v8",
      reporter: ["text", "json-summary"],
      reportsDirectory: "coverage",
      include: ["src/**/*.{ts,tsx,vue}"],
      exclude: ["src/**/*.d.ts"],
      thresholds: {
        lines: 98,
        statements: 98,
        functions: 98,
        branches: 94,
      },
    },
  },
});
