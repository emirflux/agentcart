/**
 * 3-Agent Autonomous Commerce Engine:
 *  1. Buyer Agent       — explores stores/SDKs, extracts offers & prices
 *  2. Auditor/KYA Agent — flags HTTP/WAF entry blocks, checks trust & protocols
 *  3. Settlement Agent  — selects winner against virtual wallet budget & writes ledger trace
 *
 * Default provider is `deterministic` ($0 cost, 100% reproducible).
 * Optional free/paid LLM commentary via `groq`, `gemini`, `openai`, `openrouter`, or `ollama`.
 */

export function scoreCandidate(c, kind = "commerce") {
  if (!c.reachable) {
    return {
      trustScore: 0,
      verdict: "REJECTED_BLOCKED",
      reason: `Test request blocked at entry (${c.frictions[0] || `HTTP ${c.httpStatus}`}) — not measured (a verified bot may still be allowed).`,
    };
  }

  let score = 30; // reachable HTTP 200 base
  if (c.noJsWords >= 100) score += 15;
  else if (c.noJsWords >= 25) score += 8;

  if (c.protocols.jsonLd) score += 20;
  if (c.protocols.llmsTxt) score += 10;
  if (c.protocols.textMarkdown) score += kind === "sdk" ? 20 : 10;
  if (c.protocols.ucp) score += 10;
  if (c.protocols.a2aAgentCard) score += 5;

  if (kind === "commerce") {
    if (c.price !== null) score += 10;
    else if (c.catalogCount > 0) score += 6;
    if (c.actionCount > 0) score += 5;
  }

  const capped = Math.min(100, score);
  const verdict = capped >= 75 ? "TRUSTED" : capped >= 50 ? "PARTIAL" : "HIGH_FRICTION";
  const parts = [];
  if (c.protocols.jsonLd) parts.push("JSON-LD verified");
  if (c.protocols.textMarkdown) parts.push("Markdown native");
  if (c.protocols.llmsTxt) parts.push("/llms.txt");
  if (c.protocols.ucp) parts.push("UCP manifest");
  if (c.protocols.a2aAgentCard) parts.push("A2A card");
  if (c.price !== null) parts.push(`Price ${c.currency || ""}${c.price}`);
  if (c.frictions.length > 0) parts.push(`Gaps: ${c.frictions.slice(0, 2).join(", ")}`);

  return {
    trustScore: capped,
    verdict,
    reason: parts.join(" · ") || "Basic HTML reachable",
  };
}

async function optionalLlmSummary(provider, payload) {
  if (!provider || provider === "deterministic") return null;

  const prompt = `You are the Settlement Agent summarizing a 3-agent autonomous shopping/procurement run in 2 crisp sentences (factual, no fluff).
Task: ${payload.task}
Budget: $${payload.budgetUsd}
Winner: ${payload.winner ? `${payload.winner.host} (score ${payload.winner.trustScore}/100)` : "NONE"}
Blocked stores: ${payload.blockedStores.map((b) => `${b.host} (${b.frictions[0]})`).join(", ") || "none"}`;

  const configs = {
    groq: {
      key: process.env.GROQ_API_KEY,
      url: "https://api.groq.com/openai/v1/chat/completions",
      model: "llama-3.3-70b-versatile",
    },
    openai: {
      key: process.env.OPENAI_API_KEY,
      url: "https://api.openai.com/v1/chat/completions",
      model: "gpt-4o-mini",
    },
    openrouter: {
      key: process.env.OPENROUTER_API_KEY,
      url: "https://openrouter.ai/api/v1/chat/completions",
      model: "meta-llama/llama-3.3-70b-instruct:free",
    },
    ollama: {
      key: "ollama",
      url: "http://localhost:11434/v1/chat/completions",
      model: process.env.OLLAMA_MODEL || "llama3.2",
    },
  };

  const cfg = configs[provider];
  if (!cfg || !cfg.key) return null;

  try {
    const res = await fetch(cfg.url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(provider !== "ollama" ? { Authorization: `Bearer ${cfg.key}` } : {}),
      },
      body: JSON.stringify({
        model: cfg.model,
        messages: [{ role: "user", content: prompt }],
        max_tokens: 120,
        temperature: 0.2,
      }),
    });
    if (!res.ok) return null;
    const data = await res.json();
    return data?.choices?.[0]?.message?.content?.trim() || null;
  } catch {
    return null;
  }
}

export async function runThreeAgentArena({ task, budgetUsd, candidates, kind = "commerce", provider = "deterministic" }) {
  const walletStart = Number(budgetUsd) || 1000;
  const testedAt = new Date().toISOString();

  // Enrich with Auditor / KYA scoring
  const audited = candidates.map((c) => {
    const audit = scoreCandidate(c, kind);
    return { ...c, ...audit };
  });

  const reachable = audited.filter((c) => c.reachable);
  const blocked = audited.filter((c) => !c.reachable);

  // Rank reachable: trustScore desc, tokenSavedPct desc, latencyMs asc
  const ranked = [...reachable].sort((a, b) => {
    if (b.trustScore !== a.trustScore) return b.trustScore - a.trustScore;
    const sa = a.tokenSavedPct ?? 0;
    const sb = b.tokenSavedPct ?? 0;
    if (sb !== sa) return sb - sa;
    return a.latencyMs - b.latencyMs;
  });

  const winner = ranked[0] || null;
  const virtualSpend =
    winner && winner.price !== null && winner.price <= walletStart
      ? winner.price
      : winner
        ? 0
        : 0;
  const walletAfter = Number((walletStart - virtualSpend).toFixed(2));

  const transcript = [
    {
      agent: "Buyer Agent",
      role: "Discovery & Extraction",
      message: `Visited ${audited.length} target(s) for "${task}" with a $${walletStart} virtual wallet. Successfully extracted ${reachable.length} store(s); ${blocked.length} failed/blocked at entry.`,
    },
    {
      agent: "Auditor / KYA Agent",
      role: "Trust & Protocol Verification",
      message:
        blocked.length > 0
          ? `Flagged ${blocked.length} blocked test request(s): ${blocked.map((b) => `${b.host} (${b.frictions[0]})`).join(", ")}. Highest machine-readability: ${winner ? `${winner.host} (${winner.trustScore}/100 — ${winner.reason})` : "none"}.`
          : `Zero entry blocks. Ranked ${winner ? winner.host : "none"} #1 (${winner ? winner.trustScore : 0}/100 — ${winner ? winner.reason : "N/A"}).`,
    },
    {
      agent: "Settlement Agent",
      role: "Virtual Wallet Decision",
      message: winner
        ? `Selected ${winner.host} (${winner.trustScore}/100). Recorded ${virtualSpend > 0 ? `$${virtualSpend} virtual purchase` : "discovery selection (no explicit checkout price on landing page)"} in ledger. Remaining wallet balance: $${walletAfter}.`
        : `Aborted transaction — every target blocked or failed machine-readability checks. Wallet untouched at $${walletStart}.`,
    },
  ];

  const llmNote = await optionalLlmSummary(provider, {
    task,
    budgetUsd: walletStart,
    winner,
    blockedStores: blocked,
  });

  if (llmNote) {
    transcript.push({
      agent: `Settlement Note (${provider})`,
      role: "LLM Commentary",
      message: llmNote,
    });
  }

  return {
    id: `run_${Date.now()}`,
    testedAt,
    task,
    kind,
    provider: llmNote ? provider : "deterministic",
    walletStart,
    virtualSpend,
    walletAfter,
    goalCompleted: Boolean(winner),
    winner: winner
      ? {
          host: winner.host,
          url: winner.url,
          productName: winner.productName,
          trustScore: winner.trustScore,
          verdict: winner.verdict,
          price: winner.price,
          currency: winner.currency,
          reason: winner.reason,
        }
      : null,
    blockedStores: blocked.map((b) => ({
      host: b.host,
      url: b.url,
      httpStatus: b.httpStatus,
      friction: b.frictions[0] || "BLOCKED",
    })),
    candidates: ranked.concat(blocked),
    transcript,
  };
}
