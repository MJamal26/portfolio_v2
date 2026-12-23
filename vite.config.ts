import path from "path"
import react from "@vitejs/plugin-react"
import { defineConfig } from "vite"

const VENDOR_CHUNKS: [name: string, pattern: RegExp][] = [
  ["react", /[\\/]node_modules[\\/](react|react-dom|react-router|react-router-dom|scheduler)[\\/]/],
  ["gsap", /[\\/]node_modules[\\/](gsap|@gsap[\\/]react)[\\/]/],
  ["motion", /[\\/]node_modules[\\/](motion|framer-motion|motion-dom|motion-utils)[\\/]/],
];

// https://vite.dev/config/
export default defineConfig({
  base: './',
  plugins: [react()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  build: {
    rollupOptions: {
      output: {
        // Long-lived vendor chunks that change rarely, so a content edit doesn't
        // bust them. Radix, vaul and OGL are left to the lazy chunks that use them:
        // grouping Radix would pull the dialog into the first load with the accordion.
        manualChunks(id) {
          return VENDOR_CHUNKS.find(([, pattern]) => pattern.test(id))?.[0];
        },
      },
    },
  },
});
