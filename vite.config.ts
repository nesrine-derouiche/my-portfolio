import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import { seo } from "./vite-seo-plugin";

// https://vitejs.dev/config/
export default defineConfig({
  server: {
    host: "::",
    port: 8080,
    hmr: {
      overlay: false,
    },
  },
  plugins: [react(), seo()],
  build: {
    rollupOptions: {
      output: {
        // Keep the animation engine in its own long-cacheable chunk
        manualChunks: { gsap: ["gsap", "gsap/ScrollTrigger", "gsap/ScrollSmoother", "gsap/ScrollToPlugin", "gsap/SplitText"] },
      },
    },
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
});
