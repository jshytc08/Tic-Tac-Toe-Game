// A strict static server for testing the production artifact at a Pages subpath.
// No root assets or SPA fallback: incorrect URLs must fail instead of being masked.
import http from "node:http";
import { readFile } from "node:fs/promises";
import path from "node:path";

const root = path.resolve("dist");
const prefix = "/Tic-Tac-Toe-Game/";
const types = {
  ".html": "text/html",
  ".js": "text/javascript",
  ".css": "text/css",
  ".svg": "image/svg+xml",
};
http
  .createServer(async (request, response) => {
    try {
      const pathname = decodeURIComponent(
        new URL(request.url, "http://localhost").pathname,
      );
      if (!pathname.startsWith(prefix)) {
        response.writeHead(404);
        response.end("Not found");
        return;
      }
      const relative = pathname.slice(prefix.length) || "index.html";
      const file = path.resolve(root, relative);
      if (!file.startsWith(root + path.sep)) {
        response.writeHead(404);
        response.end("Not found");
        return;
      }
      const body = await readFile(file);
      response.writeHead(200, {
        "Content-Type": types[path.extname(file)] || "application/octet-stream",
      });
      response.end(body);
    } catch {
      response.writeHead(404);
      response.end("Not found");
    }
  })
  .listen(42872, "127.0.0.1", () =>
    console.log("Pages test server: http://127.0.0.1:42872/Tic-Tac-Toe-Game/"),
  );
