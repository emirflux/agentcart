<div align="center">

<p><strong>English</strong> · <a href="README.zh-CN.md">简体中文</a> · <a href="https://ornitorank.me/arena?utm_source=github&utm_medium=agentcart">Live Arena</a></p>

# AgentCart Arena

**Open-source 3-Agent Autonomous Commerce Engine (`Buyer` → `Auditor/KYA` → `Settlement`) with virtual wallet, [`slimdom`](https://github.com/emirflux/slimdom) Rust extraction, and economic decision traces.**

*GEO asks "Did AI mention my name?" AgentCart tests what comes next: **can three autonomous agents actually read your store, trust your protocols (`JSON-LD`, `text/markdown`, `/llms.txt`, `UCP`, `A2A`), and place the order — or do you lose the sale to HTTP 403?***

[![CI](https://github.com/emirflux/agentcart/actions/workflows/ci.yml/badge.svg)](https://github.com/emirflux/agentcart/actions/workflows/ci.yml)
[![OpenSSF Scorecard](https://api.scorecard.dev/projects/github.com/emirflux/agentcart/badge)](https://scorecard.dev/viewer/?uri=github.com/emirflux/agentcart)
[![License: MIT](https://img.shields.io/badge/License-MIT-6d38f5.svg)](LICENSE)
[![Node](https://img.shields.io/badge/Node-18%2B%20zero%20deps-10B981.svg)](package.json)
[![Live Arena](https://img.shields.io/badge/Live-ornitorank.me%2Farena-6d38f5.svg)](https://ornitorank.me/arena)

<img src="assets/agentcart-hero.webp" width="880" alt="AgentCart 3-Agent Autonomous Commerce Arena Hero Demo">
<p><sub><a href="https://github.com/emirflux/agentcart/releases/download/v0.1.0/agentcart-github-hero-github-under10mb.mp4">Watch full 1080p MP4 (22s)</a> · <a href="https://ornitorank.me/arena?utm_source=github&utm_medium=agentcart">Try Live Web Sandbox</a></sub></p>

</div>

---

## Live Measured Results (`2026-12-26 UTC`, `AgentCart/0.1`)

Full reproducible traces live in [`data/arena-runs.jsonl`](data/arena-runs.jsonl).

### 1. Global Tech Stores Arena (`--preset global-tech`)
| Store | Verdict | Score | `JSON-LD` | `/llms.txt` | `/.well-known/ucp` |
| :--- | :---: | :---: | :---: | :---: | :---: |
| **`decathlon.com`** | `TRUSTED` | **90/100** | Yes | Yes | **Yes** |
| **`logitech.com`** | `TRUSTED` | **80/100** | Yes | Yes | No |
| **`target.com`** | `TRUSTED` | **80/100** | Yes | Yes | No |
| `keychron.com` | `PARTIAL` | 70/100 | No | Yes | **Yes** |
| `nike.com` | `PARTIAL` | 70/100 | Yes | No | No |
| `amazon.com` | `PARTIAL` | 50/100 | No | No | No |
| `electronics.sony.com` | `BLOCKED_HTTP_403` | **0** | — | — | — |
| `bhphotovideo.com` | `BLOCKED_HTTP_403` | **0** | — | — | — |

### 2. Turkey E-Commerce Arena (`--preset turkey-ecom`)
- **Winner:** **`mediamarkt.com.tr` (`80/100` — `JSON-LD` + `/llms.txt`)**, followed by **`vatanbilgisayar.com` (`70/100` — `/llms.txt`)**.
- **Blocked at entry (`HTTP 403` to `AgentCart/0.1`):** `trendyol.com` *(note: served `/llms.txt` `200`, UA-sensitive)*, `hepsiburada.com`, `n11.com`, `teknosa.com`, `lcw.com`, `decathlon.com.tr`, `mavi.com`.

### 3. SaaS / SDK Procurement Arena (`--preset saas-sdk`)
- **`clerk.com` (`95/100`)** & **`resend.com` (`95/100`)** → `JSON-LD` + `Accept: text/markdown` + `/llms.txt`
- `docs.stripe.com` (`75/100`), `neon.tech` (`75/100`), `docs.kinde.com` (`55/100`), `docs.lemonsqueezy.com` (`45/100`)

---

## Quick Start (`$0` Default Cost — Zero API Key Needed)

```bash
git clone https://github.com/emirflux/agentcart.git
cd agentcart

# Run any preset with 3 agents + virtual wallet ($0 deterministic mode)
node bin/agentcart.mjs arena --preset global-tech --out data/arena-runs.jsonl
node bin/agentcart.mjs arena --preset turkey-ecom
node bin/agentcart.mjs arena --preset saas-sdk

# Run a custom mission across your own URLs
node bin/agentcart.mjs run \
  --task "Buy wireless headphones under $500" \
  --budget 500 \
  --urls https://www.logitech.com/en-us,https://www.target.com

# Optional LLM commentary (bring your own free/local key)
GROQ_API_KEY=... node bin/agentcart.mjs arena --preset global-tech --provider groq
node bin/agentcart.mjs arena --preset global-tech --provider ollama
```

Automatically uses the local Rust [`slimdom`](https://github.com/emirflux/slimdom) binary when installed (~1 ms HTML-to-commerce extraction); otherwise falls back cleanly to the built-in zero-dependency HTML + JSON-LD parser.

## Architecture (3 Agents)

1. **`Buyer Agent`** — Holds the virtual wallet, visits candidate URLs, extracts product/offer metadata via `slimdom` + HTTP.
2. **`Auditor / KYA Agent`** — Verifies trust & machine-readability (`JSON-LD`, `text/markdown`, `/llms.txt`, `/.well-known/ucp`, `/.well-known/agent-card.json`) and logs `AGENT_BLOCKED_REVENUE` for 403/429/503 walls.
3. **`Settlement Agent`** — Picks the winner against budget & trust score, records the virtual purchase, and outputs an **Economic Decision Trace** (`trace.jsonl`).

## Related Ecosystem

- **Live Web Sandbox:** [ornitorank.me/arena](https://ornitorank.me/arena)
- **[`emirflux/slimdom`](https://github.com/emirflux/slimdom)** — 3.20 MB Rust HTML compressor & MCP (`diet_html`, `diet_url`)
- **[`emirflux/coding-agent-sdk-bench`](https://github.com/emirflux/coding-agent-sdk-bench)** — 50 API/SDK docs HTTP agent-readability benchmark
- **[`emirflux/open-geo-benchmarks`](https://github.com/emirflux/open-geo-benchmarks)** — 10,344-domain Global AI Search Readiness Index

## License

[MIT License](LICENSE) · Author ORCID: [`0009-0006-5144-8464`](https://orcid.org/0009-0006-5144-8464)
