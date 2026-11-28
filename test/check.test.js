import { test, before, after } from "node:test";
import assert from "node:assert";
import { createServer } from "node:http";
import { checkUrl } from "../src/check.js";

let server;
let base;

before(async () => {
  server = createServer((req, res) => {
    if (req.url === "/ok") {
      res.writeHead(200);
      res.end("ok");
    } else if (req.url === "/missing") {
      res.writeHead(404);
      res.end("nope");
    } else if (req.url === "/head-405") {
      if (req.method === "HEAD") {
        res.writeHead(405);
        res.end();
      } else {
        res.writeHead(200);
        res.end("ok");
      }
    } else if (req.url === "/redirect-no-location") {
      res.writeHead(301);
      res.end();
    } else if (req.url === "/slow") {
      // Never respond; the client should time out.
    } else {
      res.writeHead(500);
      res.end();
    }
  });
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  base = `http://127.0.0.1:${server.address().port}`;
});

after(() => {
  server.closeAllConnections?.();
  server.close();
});

test("reports ok for a 200 HEAD response", async () => {
  const r = await checkUrl(`${base}/ok`);
  assert.equal(r.ok, true);
  assert.equal(r.status, 200);
  assert.equal(r.error, null);
});

test("reports not ok for a 404 HEAD response", async () => {
  const r = await checkUrl(`${base}/missing`);
  assert.equal(r.ok, false);
  assert.equal(r.status, 404);
});

test("falls back to GET on 405", async () => {
  const r = await checkUrl(`${base}/head-405`);
  assert.equal(r.ok, true);
  assert.equal(r.status, 200);
});

test("reports ok for a 3xx response", async () => {
  const r = await checkUrl(`${base}/redirect-no-location`);
  assert.equal(r.ok, true);
  assert.equal(r.status, 301);
});

test("reports not ok for a 500 response", async () => {
  const r = await checkUrl(`${base}/boom`);
  assert.equal(r.ok, false);
  assert.equal(r.status, 500);
});

test("reports an error when the request times out", async () => {
  const r = await checkUrl(`${base}/slow`, { timeoutMs: 100 });
  assert.equal(r.ok, false);
  assert.equal(r.status, null);
  assert.ok(r.error);
});

test("reports an error when the connection is refused", async () => {
  const r = await checkUrl("http://127.0.0.1:1/");
  assert.equal(r.ok, false);
  assert.equal(r.status, null);
  assert.ok(r.error);
});
