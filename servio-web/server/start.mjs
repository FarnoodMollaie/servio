import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { dirname, extname, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { createApiMiddleware } from "./api.mjs";

try {
  process.loadEnvFile?.(".env");
} catch (error) {
  if (error.code !== "ENOENT") throw error;
}
const root = resolve(dirname(fileURLToPath(import.meta.url)), "../dist");
const mime = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
  ".ico": "image/x-icon",
  ".json": "application/json",
};
const middleware = createApiMiddleware(
  process.env.API_TARGET || "http://localhost:3000",
);
const server = createServer((request, response) => {
  void middleware(request, response, async () => {
    if (!["GET", "HEAD"].includes(request.method)) {
      response.writeHead(405);
      response.end();
      return;
    }
    try {
      const path = decodeURIComponent(
        new URL(request.url, "http://localhost").pathname,
      );
      const file = resolve(root, "." + path);
      if (file !== root && !file.startsWith(root + sep)) {
        response.writeHead(403);
        response.end();
        return;
      }
      let selected = file;
      try {
        if (!(await stat(file)).isFile())
          selected = resolve(root, "index.html");
      } catch {
        if (extname(file)) {
          response.writeHead(404);
          response.end();
          return;
        }
        selected = resolve(root, "index.html");
      }
      const contents = await readFile(selected);
      response.writeHead(200, {
        "Content-Type": mime[extname(selected)] || "application/octet-stream",
        "Cache-Control": selected.includes(`${sep}assets${sep}`)
          ? "public, max-age=31536000, immutable"
          : "no-cache",
        "X-Content-Type-Options": "nosniff",
        "Referrer-Policy": "strict-origin-when-cross-origin",
        "X-Frame-Options": "SAMEORIGIN",
      });
      response.end(request.method === "HEAD" ? undefined : contents);
    } catch {
      response.writeHead(500, { "Content-Type": "text/plain" });
      response.end(
        "Build the frontend with yarn build before starting the server.",
      );
    }
  });
});
const port = Number(process.env.WEB_PORT || 5173);
server.listen(port, process.env.WEB_HOST || "127.0.0.1", () =>
  console.log(`Servio is available at http://localhost:${port}`),
);
for (const signal of ["SIGINT", "SIGTERM"])
  process.on(signal, () => server.close(() => process.exit(0)));
