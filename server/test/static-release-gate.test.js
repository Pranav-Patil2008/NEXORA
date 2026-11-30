import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const read = (file) => fs.readFileSync(path.join(root, file), "utf8");

test("TopPerformers uses block-safe ListItemText typography", () => {
  const source = read("frontend/src/components/leaderboard/TopPerformers.jsx");
  assert.match(source, /secondaryTypographyProps=\{\{ component: "div" \}\}/);
  assert.doesNotMatch(source, /width="100%"/);
});

test("Google OAuth is centralized and not nested in auth forms", () => {
  const main = read("frontend/src/main.jsx");
  const login = read("frontend/src/components/auth/LoginForm.jsx");
  const register = read("frontend/src/components/auth/RegisterForm.jsx");
  assert.equal((main.match(/<GoogleOAuthProvider/g) || []).length, 1);
  assert.doesNotMatch(login, /GoogleOAuthProvider/);
  assert.doesNotMatch(register, /GoogleOAuthProvider/);
  assert.doesNotMatch(login, /width="100%"/);
  assert.doesNotMatch(register, /width="100%"/);
});

test("authentication rate limiting is route-specific", () => {
  const routes = read("server/src/routes/auth.routes.js");
  const app = read("server/src/app.js");
  assert.match(routes, /loginRateLimit/);
  assert.match(routes, /registerRateLimit/);
  assert.match(routes, /recoveryRateLimit/);
  assert.match(routes, /googleRateLimit/);
  assert.doesNotMatch(app, /app\.use\("\/api\/auth",\s*authLimiter/);
});

test("AI provider failures degrade to verified data instead of fabricated responses", () => {
  const controller = read("server/src/controllers/premium.controller.js");
  assert.match(controller, /AI_PROVIDER_UNAVAILABLE/);
  assert.match(controller, /AI_PROVIDER_RATE_LIMITED/);
  assert.match(controller, /AI_PROVIDER_AUTH_ERROR/);
  assert.match(controller, /data-fallback/);
  assert.match(controller, /buildFallbackAnswer/);
  assert.doesNotMatch(controller, /raw OpenAI Responses API/);
});

test("Smart Hub is the only AI application route", () => {
  const app = read("frontend/src/App.jsx");
  assert.match(app, /path="\/smart"\s+element=\{<SmartHubPage \/>\}/);
  assert.doesNotMatch(app, /vision-x/);
});

test("feedback XP is awarded only on the first submission", () => {
  const controller = read("server/src/controllers/premium.controller.js");
  assert.match(controller, /existingFeedback\s*=\s*await EventFeedback\.findOne/);
  assert.match(controller, /existingFeedback\s*\?\s*\{\}\s*:/);
  assert.match(controller, /if \(!existingFeedback\)\s*\{[\s\S]*?awardXP\(/);
  assert.match(controller, /reason:\s*"event-feedback"/);
});

test("invitations are email-first and do not require a recipient role", () => {
  const controller = read("server/src/controllers/invitation.controller.js");
  const page = read("frontend/src/pages/InvitationsPage.jsx");
  const validator = read("server/src/middleware/validate.middleware.js");
  assert.match(controller, /recipientEmail/);
  assert.match(controller, /recipientRole:\s*"guest"/);
  assert.doesNotMatch(controller, /Invitation role must be judge or guest/);
  assert.doesNotMatch(page, /label="Judge"/);
  assert.match(page, /type="email"/);
  assert.doesNotMatch(validator, /recipientRole must be judge or guest/);
});
