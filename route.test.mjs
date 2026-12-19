import test from "node:test";
import assert from "node:assert/strict";
import http from "node:http";
import {once} from "node:events";
import {routeRead} from "./route.mjs";
import {gateway} from "./server.mjs";

for (const [east,west,expected,tries] of [[true,true,"East",1],[true,false,"East",1],[false,true,"West",2],[false,false,null,2]]) {
  test("availability " + [east,west],async () => {
    const result = await routeRead(region => {
      if (!(region === "East" ? east : west)) throw Error();
      return "Bulletin 17";
    });
    assert.equal(result.region,expected);
    assert.equal(result.status,expected ? 200 : 503);
    assert.equal(result.attempts.length,tries);
  });
}
test("HTTP timeout, outage and preferred-region recovery",async t => {
  async function start(server) {
    server.listen(0,"127.0.0.1"); await once(server,"listening");
    t.after(() => { server.closeAllConnections(); return new Promise(resolve => server.close(resolve)); });
    return "http://127.0.0.1:" + server.address().port;
  }
  let mode = "stall", westStatus = 200;
  const East = await start(http.createServer((req,res) => {
    if (mode !== "stall") res.writeHead(mode === "healthy" ? 200 : 503).end("Bulletin 17");
  }));
  const West = await start(http.createServer((req,res) => res.writeHead(westStatus).end("Bulletin 17")));
  const url = await start(gateway({East,West},300)) + "/read";
  const fallback = await (await fetch(url)).json();
  assert.equal(fallback.region,"West"); assert.equal(fallback.value,"Bulletin 17");
  mode = "failed"; westStatus = 503;
  assert.equal((await fetch(url)).status,503);
  mode = "healthy";
  assert.equal((await (await fetch(url)).json()).region,"East");
  assert.equal((await fetch(url,{method:"POST"})).status,404);
});