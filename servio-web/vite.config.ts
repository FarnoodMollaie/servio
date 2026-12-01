import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig, loadEnv } from "vite";
import { createApiMiddleware } from "./server/api.mjs";

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  const middleware = createApiMiddleware(
    env.API_TARGET || "http://localhost:3000",
  );
  return {
    plugins: [
      react(),
      tailwindcss(),
      {
        name: "servio-api-adapter",
        configureServer(server) {
          server.middlewares.use(middleware);
        },
        configurePreviewServer(server) {
          server.middlewares.use(middleware);
        },
      },
    ],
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
  };
});
