# Contributing to AgentCart

Contributions are welcome — especially new store/SDK presets, protocol detectors (`UCP`, `ACP`, `A2A`, `x402`), and verified bug reports.

## Local Setup

```bash
node --version   # Node 18+
node bin/agentcart.mjs --help
node bin/agentcart.mjs arena --preset saas-sdk
```

## Pull Request Checklist
1. Keep zero runtime npm dependencies.
2. Never commit API keys or fabricated benchmark data — every run in `data/` must be reproduced live with exact UTC timestamp.
3. Run `node --check bin/agentcart.mjs src/extractor.mjs src/agents.mjs`.
