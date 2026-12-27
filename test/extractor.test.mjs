import test from "node:test";
import assert from "node:assert/strict";
import { classifyProbeState } from "../src/extractor.mjs";
import { scoreCandidate } from "../src/agents.mjs";

test("classifyProbeState distinguishes found, blocked (403/429/503), missing (404/410), and error", () => {
  assert.equal(classifyProbeState({ ok: true, status: 200 }, true), "found");
  assert.equal(classifyProbeState({ ok: true, status: 403 }, false), "blocked");
  assert.equal(classifyProbeState({ ok: true, status: 429 }, false), "blocked");
  assert.equal(classifyProbeState({ ok: true, status: 503 }, false), "blocked");
  assert.equal(classifyProbeState({ ok: true, status: 404 }, false), "missing");
  assert.equal(classifyProbeState({ ok: true, status: 410 }, false), "missing");
  assert.equal(classifyProbeState({ ok: true, status: 500 }, false), "error");
  assert.equal(classifyProbeState({ ok: false, status: 0 }, false), "error");
});

test("scoreCandidate reports entry blocks honestly without claiming lost revenue", () => {
  const res = scoreCandidate({ reachable: false, httpStatus: 403, frictions: ["BLOCKED_HTTP_403"] });
  assert.equal(res.verdict, "REJECTED_BLOCKED");
  assert.match(res.reason, /Test request blocked at entry/i);
  assert.doesNotMatch(res.reason, /AGENT_BLOCKED_REVENUE|lost sale/i);
});
