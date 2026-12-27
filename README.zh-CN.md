<div align="center">

<p><a href="README.md">English</a> · <strong>简体中文</strong> · <a href="https://ornitorank.me/arena?utm_source=github&utm_medium=agentcart_zh">在线 Arena</a></p>

# AgentCart Arena

**开源三智能体自主商务沙箱（`Buyer` 买手 → `Auditor/KYA` 审计 → `Settlement` 结算）：内置虚拟钱包、[`slimdom`](https://github.com/emirflux/slimdom) Rust 极速解析与经济决策轨迹（Economic Decision Trace）。**

<img src="assets/agentcart-hero.webp" width="880" alt="AgentCart 三智能体自主商务沙箱演示">
<p><sub><a href="https://github.com/emirflux/agentcart/releases/download/v0.1.0/agentcart-github-hero-github-under10mb.mp4">观看完整 1080p MP4（22 秒）</a> · <a href="https://ornitorank.me/arena?utm_source=github&utm_medium=agentcart_zh">在线体验沙箱</a></sub></p>

</div>

---

## 核心解决什么问题？

- **GEO** 只问：“AI 有没有提到我的名字？”
- **AgentCart** 直接实测下一步：**3 个自主 Agent 带着虚拟钱包去真实商店/SDK 购物，哪些网站能读懂并成交，哪些因为 HTTP 403 / 缺少 JSON-LD / 缺少 UCP 直接丢单（`AGENT_BLOCKED_REVENUE`）？**

## 实测亮点（`2026-12-26 UTC`）

- **全球科技电商：** `decathlon.com`（**90/100**，`JSON-LD` + `/llms.txt` + **`/.well-known/ucp`**）、`logitech.com`（80）、`target.com`（80）、`keychron.com`（70，支持 **`UCP`**）；`electronics.sony.com` 与 `bhphotovideo.com` 均返回 `HTTP 403`。
- **土耳其电商：** `mediamarkt.com.tr`（**80/100**，`JSON-LD` + `/llms.txt`）、`vatanbilgisayar.com`（70）；7 家站点对 `AgentCart/0.1` 返回 `403`。
- **SaaS / SDK：** `clerk.com` 与 `resend.com`（**95/100**）领先 `stripe`（75）、`neon`（75）、`kinde`（55）、`lemonsqueezy`（45）。

## 快速开始（默认 `$0` 零成本，无需 API Key）

```bash
git clone https://github.com/emirflux/agentcart.git
cd agentcart

node bin/agentcart.mjs arena --preset global-tech --out data/arena-runs.jsonl
node bin/agentcart.mjs arena --preset turkey-ecom
node bin/agentcart.mjs arena --preset saas-sdk

# 可选：接入免费 Groq 或本地 Ollama 生成决策摘要
GROQ_API_KEY=... node bin/agentcart.mjs arena --preset global-tech --provider groq
node bin/agentcart.mjs arena --preset global-tech --provider ollama
```

## 许可证

[MIT License](LICENSE) · 在线体验：[ornitorank.me/arena](https://ornitorank.me/arena)
