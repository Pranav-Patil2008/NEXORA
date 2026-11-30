import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

const read = (relative) => fs.readFileSync(path.join(root, relative), "utf8");

test("frontend route table exposes Smart Hub and role dashboards", () => {
  const app = read("src/App.jsx");
  for (const route of ["/smart", "/admindashboard", "/organizerdashboard", "/events"]) {
    assert.match(app, new RegExp(`path=["']${route.replace("/", "\\/")}["']`));
  }
});

test("Smart Hub has all three role experiences", () => {
  const page = read("src/pages/SmartHubPage.jsx");
  for (const role of ["admin", "organizer", "participant"]) {
    assert.match(page, new RegExp(`^  ${role}:`, "m"));
  }
  assert.match(page, /Conversation history/);
  assert.match(page, /8000/);
});

test("frontend API client has refresh-token loop protection", () => {
  const client = read("src/services/apiClient.js");
  assert.match(client, /_retry/);
  assert.match(client, /refresh-token/);
  assert.match(client, /withCredentials:\s*true/);
});

test("home page works when no local frontend env file exists", () => {
  const page = read("src/pages/HomePage.jsx");
  assert.match(page, /VITE_API_URL\s*\|\|\s*"http:\/\/localhost:8011\/api"/);
});

test("no runtime .env files are shipped", () => {
  assert.equal(fs.existsSync(path.join(root, ".env")), false);
  assert.equal(fs.existsSync(path.join(root, "server/.env")), false);
  assert.equal(fs.existsSync(path.join(root, "frontend/.env")), false);
});
