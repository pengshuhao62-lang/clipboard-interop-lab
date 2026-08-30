import { createServer, type Server } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { extname, join, normalize, resolve } from "node:path";

export type LocalServer = { url: string; close: () => Promise<void> };

const mimeTypes: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".svg": "image/svg+xml",
};

export async function startStaticServer(rootDirectory: string, requestedPort = 4173): Promise<LocalServer> {
  const root = resolve(rootDirectory);
  const server = createServer(async (request, response) => {
    try {
      const requestUrl = new URL(request.url ?? "/", "http://127.0.0.1");
      const relative = decodeURIComponent(requestUrl.pathname).replace(/^\/+/, "") || "test-pages/index.html";
      const candidate = resolve(join(root, normalize(relative)));
      if (!candidate.startsWith(root + "/") && candidate !== root) {
        response.writeHead(403).end("Forbidden");
        return;
      }
      const fileInfo = await stat(candidate);
      if (!fileInfo.isFile()) {
        response.writeHead(404).end("Not found");
        return;
      }
      response.writeHead(200, { "Content-Type": mimeTypes[extname(candidate)] ?? "application/octet-stream", "Cache-Control": "no-store" });
      response.end(await readFile(candidate));
    } catch {
      response.writeHead(404).end("Not found");
    }
  });
  await new Promise<void>((resolvePromise, reject) => {
    const onError = (error: Error) => { server.off("error", onError); reject(error); };
    server.once("error", onError);
    server.listen(requestedPort, "127.0.0.1", () => { server.off("error", onError); resolvePromise(); });
  });
  const address = server.address();
  if (!address || typeof address === "string") throw new Error("local server did not expose a port");
  return { url: `http://127.0.0.1:${address.port}`, close: () => closeServer(server) };
}

function closeServer(server: Server): Promise<void> {
  return new Promise((resolvePromise) => server.close(() => resolvePromise()));
}

if (process.argv[1]?.endsWith("local-server.ts")) {
  const root = resolve(process.cwd(), "dist");
  startStaticServer(root).then((server) => {
    console.log(`Clipboard test server: ${server.url}/test-pages/index.html`);
    process.once("SIGINT", () => void server.close().then(() => process.exit(0)));
  }).catch((error) => { console.error(error); process.exitCode = 2; });
}
