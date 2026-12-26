# AgentCart Architecture & Economic Decision Trace Schema

`AgentCart` runs a lightweight, reproducible **3-agent autonomous commerce loop** over real HTTP endpoints with zero headless-browser overhead.

## 1. Execution Pipeline

```text
Task + Virtual Wallet ($) + Candidate URLs
            │
            ▼
  ┌─────────────────────┐
  │ 1. Buyer Agent      │  Fetches HTML + probes Accept: text/markdown,
  │    (Discovery)      │  /llms.txt, /.well-known/ucp, /.well-known/agent-card.json.
  │                     │  Pipes HTML through slimdom-rust (~1 ms) when available.
  └──────────┬──────────┘
             ▼
  ┌─────────────────────┐
  │ 2. Auditor / KYA    │  Scores trust & machine-readability (0–100).
  │    (Verification)   │  Logs 403/429/503 walls as AGENT_BLOCKED_REVENUE.
  └──────────┬──────────┘
             ▼
  ┌─────────────────────┐
  │ 3. Settlement Agent │  Enforces budget, selects winner (or aborts),
  │    (Ledger Verdict) │  updates virtual wallet & emits trace.jsonl.
  └─────────────────────┘
```

## 2. Extraction Modes

1. **`slimdom-rust` (preferred):** When the `slimdom` Rust binary (`>= v0.3.2`) is on `PATH` or configured via `SLIMDOM_BIN`, raw HTML is piped to `slimdom parse - --base-url <url> --format json` for ~1 ms commerce extraction (`name`, `price`, `currency`, `availability`, `rating`, `catalog`, `buttons`, `inputs`).
2. **`builtin-html` (zero-dependency fallback):** Pure Node.js JSON-LD (`Product` / `Offer` / `AggregateRating`) + title + visible word count parser.

## 3. Friction Codes

| Code | Meaning |
| :--- | :--- |
| `BLOCKED_HTTP_403` / `429` / `503` | Entry blocked by WAF / bot wall (`AGENT_BLOCKED_REVENUE`). |
| `NETWORK_TIMEOUT` / `NETWORK_*` | Target unreachable within timeout window. |
| `JS_SHELL` | Fewer than 25 visible words in raw no-JS server HTML. |
| `MISSING_JSONLD` | No `<script type="application/ld+json">` block found. |
| `MISSING_PRICE` | No structured product price or catalog cards extracted (`commerce` mode). |
| `NO_TEXT_MARKDOWN` | `Accept: text/markdown` returned HTML instead of Markdown (`sdk` mode). |
| `NO_LLMS_TXT` | `/llms.txt` missing or returned an HTML fallback. |
| `NO_UCP_MANIFEST` | `/.well-known/ucp` manifest not detected (`commerce` mode). |

## 4. Economic Decision Trace (`data/arena-runs.jsonl`)

Each line in `arena-runs.jsonl` is a standalone JSON object:

```json
{
  "id": "run_1798290000000",
  "testedAt": "2026-12-26T13:37:00.000Z",
  "task": "Buy pro computer peripherals or gear under $500",
  "kind": "commerce",
  "provider": "deterministic",
  "walletStart": 500,
  "virtualSpend": 0,
  "walletAfter": 500,
  "goalCompleted": true,
  "winner": { "host": "decathlon.com", "trustScore": 90, "verdict": "TRUSTED" },
  "blockedStores": [{ "host": "electronics.sony.com", "httpStatus": 403, "friction": "BLOCKED_HTTP_403" }],
  "candidates": [],
  "transcript": []
}
```

## 5. LLM Provider Modes (`--provider`)

- **`deterministic` (default, `$0` API cost):** Fully reproducible, zero external LLM calls.
- **`groq`:** Uses `GROQ_API_KEY` (`llama-3.3-70b-versatile`) for a 2-sentence settlement summary.
- **`openai`:** Uses `OPENAI_API_KEY` (`gpt-4o-mini`).
- **`openrouter`:** Uses `OPENROUTER_API_KEY` (`meta-llama/llama-3.3-70b-instruct:free`).
- **`ollama`:** Calls local `http://localhost:11434/v1/chat/completions` (`$0` local).
