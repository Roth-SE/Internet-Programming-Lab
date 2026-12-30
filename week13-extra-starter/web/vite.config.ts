/// <reference types="vitest/config" />
import { defineConfig } from "vite";
import vue from "@vitejs/plugin-vue";

export default defineConfig({
  plugins: [vue()],
  // css: style.test.ts reads style.css with ?raw
  test: { environment: "jsdom", css: true },
});
