# Launch Kit — `AgentCart Arena` + `coding-agent-sdk-bench` (`2026-12-28` Burst Window)

> **Best Coordinated Window:** Monday `2026-12-28`, **`16:30–18:00 TR`** (`08:30–10:00 US ET`).  
> Posting Show HN + X + LinkedIn + China KOLs inside the **same 6-hour window** maximizes GitHub Trending velocity.

---

## 1. Show HN (Hacker News) — Natural Human Skeleton

> **Rule:** HN forbids AI-written or AI-edited text. Rewrite this outline in your own natural words before posting!

- **URL:** `https://github.com/emirflux/agentcart` *(or `https://ornitorank.me/arena`)*
- **Title idea:** `Show HN: AgentCart – 3-agent commerce arena testing which stores block AI agents`
- **Key real facts to mention in your own words:**
  - Built a small zero-dep Node CLI (`+ optional 3.2 MB Rust slimdom HTML extractor`) with 3 agents (`Buyer`, `Auditor/KYA`, `Settlement`) + a virtual wallet.
  - Default runs in `$0` deterministic mode (no API key needed); optional Groq/OpenAI/OpenRouter/Ollama summary.
  - Tested 18 real stores/SDKs on `2026-12-26 UTC` (all raw traces in `data/arena-runs.jsonl`):
    - **`decathlon.com` (90/100)** and **`keychron.com` (70/100)** already expose live **`/.well-known/ucp`** manifests!
    - **`electronics.sony.com`**, **`bhphotovideo.com`**, **`hepsiburada.com`**, **`teknosa.com`** returned `HTTP 403` to `AgentCart/0.1` (`AGENT_BLOCKED_REVENUE`).
    - On the SaaS/SDK side: `clerk.com` & `resend.com` (`95/100`) beat `stripe` (`75`), `neon` (`75`), `kinde` (`55`), `lemonsqueezy` (`45`).
  - Ask for honest feedback on whether `UCP` / `A2A` / `text/markdown` detection handles edge cases fairly.

---

## 2. X / Twitter — 5-Tweet Thread

```text
1/ Everyone talks about "GEO" (will AI mention my name?).
We built what comes next: AgentCart Arena (MIT) — 3 autonomous agents (Buyer, Auditor/KYA, Settlement) with a $500 virtual wallet visiting real stores & SDK docs.

Live replay: https://ornitorank.me/arena
Repo: https://github.com/emirflux/agentcart 🧵

2/ Surprise #1 from our live 2026-12-26 UTC run (raw logs in repo):
Both decathlon.com (90/100) and keychron.com (70/100) ALREADY serve live /.well-known/ucp manifests for agentic commerce.
Most retailers haven't noticed yet.

3/ Surprise #2 — AGENT_BLOCKED_REVENUE:
electronics.sony.com, bhphotovideo.com, hepsiburada.com, teknosa.com & decathlon.com.tr all returned HTTP 403 to our transparent AgentCart/0.1 user-agent.
When an agent hits a 403, it doesn't solve a CAPTCHA — it buys from the store that stayed open.

4/ Same engine on SaaS/SDK docs (under $50/mo virtual budget):
• clerk.com — 95/100 (JSON-LD + text/markdown + /llms.txt)
• resend.com — 95/100
• docs.stripe.com — 75/100
• neon.tech — 75/100
• docs.kinde.com — 55/100
• docs.lemonsqueezy.com — 45/100

5/ Runs in $0 deterministic mode (no API key needed), zero npm deps, optional Rust slimdom (~1 ms HTML extractor), and optional Groq/Ollama commentary.
Star / fork / add your store: https://github.com/emirflux/agentcart
```

---

## 3. LinkedIn Post (E-Commerce & Agency Angle — Put Links in First Comment!)

```text
Most brands are still arguing about "AI Visibility Scores."
We tested the question that actually drives revenue in 2027:

When 3 autonomous AI agents (Buyer → Auditor/KYA → Settlement) carry a $500 virtual wallet into real e-commerce stores, who gets the order — and who gets skipped?

What we measured live on Dec 26, 2026 (full raw JSONL logs published under MIT):
• Decathlon US (90/100) & Keychron (70/100) already publish live /.well-known/ucp manifests.
• Sony US, B&H Photo, Hepsiburada, Teknosa & Decathlon TR returned HTTP 403 to AgentCart/0.1.
• MediaMarkt TR (80/100) led Turkey with both JSON-LD + /llms.txt.

An agent doesn't wait around when a store throws a 403 or hides prices inside client-side JS. It buys from the competitor that stayed machine-readable.

We open-sourced the full 3-agent arena (MIT, $0 local mode) and put a live interactive sandbox online so anyone can test up to 6 URLs.

Links in the first comment 👇
```

*First comment:* `Live sandbox: https://ornitorank.me/arena | Open-source repo (MIT): https://github.com/emirflux/agentcart`

---

## 4. China Developer Post (Juejin / Zhihu / Linux.do)

```text
标题：实测让 3 个自主 AI Agent 带 500 美元虚拟钱包逛真实电商：Decathlon 和 Keychron 已上线 UCP，多家巨头直接 403 丢单

我们开源了 AgentCart Arena（MIT，零 npm 依赖，默认 $0 无 API Key 运行，内置 Rust slimdom ~1ms HTML 压缩器）：
- 买手 Agent（Buyer）：读取真实商品页与 JSON-LD / text/markdown / /llms.txt / /.well-known/ucp / A2A Card
- 审计 Agent（Auditor/KYA）：标记 WAF 403/503（AGENT_BLOCKED_REVENUE）并打信任分
- 结算 Agent（Settlement）：在虚拟预算内拍板成交，输出可复现 JSONL 轨迹

2026-12-26 实测亮点：
- 全球科技电商：decathlon.com（90/100）和 keychron.com（70/100）已上线 /.well-known/ucp；Sony US 和 B&H 返回 HTTP 403
- SaaS/SDK：clerk.com、resend.com（95/100）领先 stripe（75）、neon（75）、kinde（55）、lemonsqueezy（45）

GitHub（附完整原始 trace）：https://github.com/emirflux/agentcart
在线体验（免登录）：https://ornitorank.me/arena
```

---

## 5. High-Intent Developer Newsletters (`$0` Editorial Pitches)

| Newsletter | Submit URL | 2-Line Copy-Paste Pitch |
| :--- | :--- | :--- |
| **TLDR / TLDR AI** | https://tldr.tech/submissions | `AgentCart Arena (MIT) — Open-source 3-agent autonomous commerce arena (Buyer/Auditor/Settlement) with virtual wallet testing real stores & SDK docs. Live run found decathlon.com & keychron.com already serving /.well-known/ucp while Sony/B&H return 403. https://github.com/emirflux/agentcart` |
| **Node Weekly** | https://nodeweekly.com/submit | `AgentCart (MIT, zero-dep Node 18+ CLI) — Run 3 agents with a virtual wallet across real stores & SDK docs, probing JSON-LD, text/markdown, /llms.txt, UCP & A2A Card. https://github.com/emirflux/agentcart` |
| **Python Weekly** | https://www.pythonweekly.com/submit | `Coding-Agent SDK Bench (MIT) — Reproducible Python benchmark measuring HTTP agent-readability signals across 50 popular API/SDK docs (11/49 miss Accept: text/markdown, 3/49 have non-405 /llms.txt errors, 6 POST-only MCP 405s transparently excluded). https://github.com/emirflux/coding-agent-sdk-bench` |
| **Changelog News** | https://changelog.com/news/submit | `We tested 18 real stores & SDK docs with a 3-agent commerce CLI (AgentCart, MIT) and found live /.well-known/ucp manifests on Decathlon & Keychron while Sony & B&H return HTTP 403. https://github.com/emirflux/agentcart` |
