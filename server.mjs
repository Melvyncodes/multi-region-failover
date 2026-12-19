import http from "node:http";
import {pathToFileURL} from "node:url";
import {routeRead} from "./route.mjs";

export function gateway(origins, timeoutMs = 500) {
  return http.createServer(async (request,response) => {
    if (request.method !== "GET" || request.url !== "/read") {
      response.writeHead(404).end();
      return;
    }
    const result = await routeRead(async region => {
      const upstream = await fetch(origins[region], {signal: AbortSignal.timeout(timeoutMs), redirect:"error"});
      if (!upstream.ok) {
        await upstream.body?.cancel();
        throw Error("Unavailable");
      }
      return await upstream.text();
    });
    response.writeHead(result.status, {"Content-Type":"application/json","Cache-Control":"no-store"});
    response.end(JSON.stringify(result));
  });
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const down = new Set(process.argv.slice(2));
  for (const [region, port] of [["East",8781],["West",8782]]) {
    http.createServer((req,res) => res.writeHead(down.has(region) ? 503 : 200).end("Bulletin 17")).listen(port,"127.0.0.1");
  }
  gateway({East:"http://127.0.0.1:8781",West:"http://127.0.0.1:8782"}).listen(8780,"127.0.0.1", () => console.log("Read http://127.0.0.1:8780/read · Ctrl+C to stop"));
}