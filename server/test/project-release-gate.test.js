import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import http from "node:http";
import app from "../src/app.js";

const request = async (method, route, body) => {
  const server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const { port } = server.address();
  try {
    const response = await fetch(`http://127.0.0.1:${port}${route}`, {
      method,
      headers: body ? { "content-type": "application/json" } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    });
    const json = await response.json();
    return { status: response.status, body: json };
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
};

test("health endpoint is available", async () => {
  const response = await request("GET", "/health");
  assert.equal(response.status, 200);
  assert.equal(response.body.success, true);
});

test("unknown API routes return JSON 404", async () => {
  const response = await request("GET", "/api/does-not-exist");
  assert.equal(response.status, 404);
  assert.equal(response.body.success, false);
  assert.match(response.body.message, /Route not found/);
});

test("protected Smart Hub endpoint rejects anonymous access", async () => {
  const response = await request("POST", "/api/premium/assistant", { message: "hello" });
  assert.equal(response.status, 401);
});

test("environment templates contain no real secret values", () => {
  const files = [
    "../.env.example",
    "../server/.env.example",
    "../frontend/.env.example",
  ];
  for (const file of files) {
    const target = path.resolve(process.cwd(), file);
    const content = fs.readFileSync(target, "utf8");
    assert.doesNotMatch(content, /AQ\.[A-Za-z0-9_-]{20,}/);
    assert.doesNotMatch(content, /byiksezuhcbdczgr/i);
  }
});
