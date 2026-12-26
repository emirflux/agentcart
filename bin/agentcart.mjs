#!/usr/bin/env node
/**
 * agentcart CLI — Open-source 3-Agent Autonomous Commerce Arena (MIT)
 *
 * Usage:
 *   npx agentcart run --task "Buy ANC headphones under $500" --budget 500 --urls https://www.logitech.com/en-us,https://www.sony.com
 *   npx agentcart arena --preset turkey-ecom --out data/arena-runs.jsonl
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { inspectCandidate } from "../src/extractor.mjs";
import { runThreeAgentArena } from "../src/agents.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PRESETS_PATH = path.resolve(__dirname, "..", "data", "presets.json");

function parseArgs(argv) {
  const args = argv.slice(2);
  const cmd = args[0] || "help";
  const opts = { cmd, task: "", budget: 500, urls: [], preset: "", provider: "deterministic", out: "", json: false, kind: "commerce" };

  for (let i = 1; i < args.length; i++) {
    const a = args[i];
    if (a === "--task" && args[i + 1]) opts.task = args[++i];
    else if (a === "--budget" && args[i + 1]) opts.budget = Number(args[++i]) || 500;
    else if (a === "--urls" && args[i + 1]) opts.urls = args[++i].split(",").map((s) => s.trim()).filter(Boolean);
    else if (a === "--preset" && args[i + 1]) opts.preset = args[++i];
    else if (a === "--provider" && args[i + 1]) opts.provider = args[++i];
    else if (a === "--kind" && args[i + 1]) opts.kind = args[++i];
    else if (a === "--out" && args[i + 1]) opts.out = args[++i];
    else if (a === "--json") opts.json = true;
  }
  return opts;
}

function appendJsonl(filePath, obj) {
  fs.mkdirSync(path.dirname(path.resolve(filePath)), { recursive: true });
  fs.appendFileSync(path.resolve(filePath), JSON.stringify(obj) + "\n", "utf8");
}

function printHuman(res) {
  console.log(`\n============================================================`);
  console.log(`AgentCart Arena  |  ${res.task}`);
  console.log(`Wallet: $${res.walletStart} -> $${res.walletAfter} (spend: $${res.virtualSpend}) | Mode: ${res.provider}`);
  console.log(`============================================================\n`);
  for (const t of res.transcript) {
    console.log(`[${t.agent} · ${t.role}]`);
    console.log(`  ${t.message}\n`);
  }
  console.log(`Candidates (${res.candidates.length}):`);
  for (const c of res.candidates) {
    const tag = c.reachable ? `${c.trustScore}/100` : `BLOCKED (${c.frictions[0]})`;
    console.log(`  - ${c.host.padEnd(22)} ${tag.padEnd(22)} ${c.extractor} | JSON-LD:${c.protocols.jsonLd ? "Y" : "N"} MD:${c.protocols.textMarkdown ? "Y" : "N"} llms:${c.protocols.llmsTxt ? "Y" : "N"} UCP:${c.protocols.ucp ? "Y" : "N"}`);
  }
  console.log(`\nLive Replay UI: https://ornitorank.me/arena\n`);
}

async function main() {
  const opts = parseArgs(process.argv);
  if (opts.cmd === "help" || opts.cmd === "-h" || opts.cmd === "--help") {
    console.log(`agentcart — Open-Source 3-Agent Autonomous Commerce Arena (MIT)

Commands:
  agentcart run --task "..." --budget 500 --urls url1,url2 [--provider deterministic|groq|openai|openrouter|ollama] [--out trace.jsonl] [--json]
  agentcart arena --preset global-tech|turkey-ecom|saas-sdk [--out data/arena-runs.jsonl] [--json]

Zero-cost default: uses deterministic mode + optional local slimdom Rust binary.`);
    return;
  }

  let task = opts.task;
  let budget = opts.budget;
  let urls = opts.urls;
  let kind = opts.kind;

  if (opts.cmd === "arena") {
    const presets = JSON.parse(fs.readFileSync(PRESETS_PATH, "utf8"));
    const p = presets[opts.preset];
    if (!p) {
      console.error(`Unknown preset "${opts.preset}". Available: ${Object.keys(presets).join(", ")}`);
      process.exit(1);
    }
    task = task || p.task;
    budget = opts.budget !== 500 ? opts.budget : p.budgetUsd;
    urls = p.urls;
    kind = p.kind;
  }

  if (!task || urls.length === 0) {
    console.error("Provide --task and --urls (or use `agentcart arena --preset <name>`).");
    process.exit(1);
  }

  const candidates = await Promise.all(urls.map((u) => inspectCandidate(u, kind)));
  const result = await runThreeAgentArena({
    task,
    budgetUsd: budget,
    candidates,
    kind,
    provider: opts.provider,
  });

  if (opts.out) appendJsonl(opts.out, result);

  if (opts.json) console.log(JSON.stringify(result, null, 2));
  else printHuman(result);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
