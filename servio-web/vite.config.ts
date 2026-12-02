import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: { port: 5173, strictPort: true },
  preview: { port: 5173, strictPort: true },
  build: {
    rollupOptions: {
      output: {
        manualChunks: (id: string) =>
          id.includes("node_modules/recharts") ||
          id.includes("node_modules/d3-") ||
          id.includes("node_modules/victory-vendor")
            ? "charts"
            : undefined,
      },
    },
  },
});
