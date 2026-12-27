/**
 * agentcart — Real-Web Extractor with optional `slimdom` Rust accelerator.
 * Probes HTTP/WAF friction, JSON-LD Product/Offer, Accept: text/markdown,
 * /llms.txt, /.well-known/ucp, and /.well-known/agent-card.json.
 */
import { execFileSync } from "node:child_process";
import fs from "node:fs";

const UA = "AgentCart/0.1 (+https://github.com/emirflux/agentcart)";

function findSlimdomBinary() {
  const envBin = process.env.SLIMDOM_BIN;
  if (envBin && fs.existsSync(envBin)) return envBin;
  const winDefault = "C:\\codes\\dom-diet\\target\\release\\slimdom.exe";
  if (fs.existsSync(winDefault)) return winDefault;
  try {
    execFileSync("slimdom", ["--version"], { stdio: "ignore" });
    return "slimdom";
  } catch {
    return null;
  }
}

const SLIMDOM_BIN = findSlimdomBinary();

function stripWords(html) {
  const clean = html
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<noscript[\s\S]*?<\/noscript>/gi, " ")
    .replace(/<!--[\s\S]*?-->/g, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  return clean ? clean.split(" ").length : 0;
}

function extractTitle(html) {
  const m = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  return m ? m[1].replace(/\s+/g, " ").trim().slice(0, 140) : "";
}

function extractJsonLdSummary(html) {
  const types = [];
  let name = null;
  let price = null;
  let currency = null;
  let availability = null;
  let rating = null;
  let count = 0;

  const rx = /<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi;
  let m;
  while ((m = rx.exec(html)) !== null) {
    count++;
    try {
      const parsed = JSON.parse(m[1].trim());
      const nodes = Array.isArray(parsed)
        ? parsed
        : parsed["@graph"] && Array.isArray(parsed["@graph"])
          ? parsed["@graph"]
          : [parsed];
      for (const n of nodes) {
        if (!n || typeof n !== "object") continue;
        const t = n["@type"];
        if (t) {
          for (const item of Array.isArray(t) ? t : [t]) {
            if (typeof item === "string" && !types.includes(item)) types.push(item);
          }
        }
        const isProduct = String(t || "").toLowerCase().includes("product");
        if (isProduct && !name && n.name) name = String(n.name);
        if (n.offers && !price) {
          const off = Array.isArray(n.offers) ? n.offers[0] : n.offers;
          if (off && (off.price || off.lowPrice)) {
            price = Number(String(off.price || off.lowPrice).replace(/[^0-9.]/g, "")) || null;
            currency = off.priceCurrency || null;
            availability = off.availability ? String(off.availability).split("/").pop() : null;
          }
        }
        if (n.aggregateRating && !rating && n.aggregateRating.ratingValue) {
          rating = Number(n.aggregateRating.ratingValue) || null;
        }
      }
    } catch {
      // malformed JSON-LD ignored gracefully
    }
  }
  return { count, types, name, price, currency, availability, rating };
}

function trySlimdom(html, baseUrl) {
  if (!SLIMDOM_BIN) return null;
  try {
    const out = execFileSync(SLIMDOM_BIN, ["parse", "-", "--base-url", baseUrl, "--format", "json"], {
      input: html,
      encoding: "utf8",
      timeout: 5000,
      maxBuffer: 4 * 1024 * 1024,
    });
    return JSON.parse(out);
  } catch {
    return null;
  }
}

async function safeFetch(url, headers = {}, timeoutMs = 9000) {
  const ac = new AbortController();
  const timer = setTimeout(() => ac.abort(), timeoutMs);
  const start = performance.now();
  try {
    const res = await fetch(url, {
      method: "GET",
      headers: { "User-Agent": UA, ...headers },
      redirect: "follow",
      signal: ac.signal,
    });
    const text = (await res.text()).slice(0, 450000);
    return {
      ok: true,
      url: res.url,
      status: res.status,
      contentType: res.headers.get("content-type") || "",
      bytes: Buffer.byteLength(text, "utf8"),
      text,
      ms: Math.round(performance.now() - start),
    };
  } catch (err) {
    return {
      ok: false,
      url,
      status: 0,
      contentType: "",
      bytes: 0,
      text: "",
      ms: Math.round(performance.now() - start),
      error: err?.name === "AbortError" ? "TIMEOUT" : String(err?.message || err),
    };
  } finally {
    clearTimeout(timer);
  }
}

export function classifyProbeState(res, isMatch) {
  if (isMatch) return "found";
  if (!res || !res.ok || res.status === 0) return "error";
  if (res.status === 403 || res.status === 429 || res.status === 503) return "blocked";
  if (res.status === 404 || res.status === 410) return "missing";
  return "error";
}

export async function inspectCandidate(rawUrl, kind = "commerce") {
  const normalized = /^https?:\/\//i.test(rawUrl) ? rawUrl : `https://${rawUrl}`;
  const parsed = new URL(normalized);
  const origin = parsed.origin;
  const host = parsed.hostname.replace(/^www\./, "");

  const [htmlRes, mdRes, llmsRes, ucpRes, a2aRes] = await Promise.all([
    safeFetch(normalized, { Accept: "text/html,application/xhtml+xml" }),
    safeFetch(normalized, { Accept: "text/markdown, text/plain;q=0.8, text/html;q=0.5" }),
    safeFetch(`${origin}/llms.txt`, { Accept: "text/plain, text/markdown, */*" }, 6000),
    safeFetch(`${origin}/.well-known/ucp`, { Accept: "application/json, */*" }, 5000),
    safeFetch(`${origin}/.well-known/agent-card.json`, { Accept: "application/json, */*" }, 5000),
  ]);

  const head = htmlRes.text.slice(0, 5000);
  const wafBlocked =
    !htmlRes.ok ||
    htmlRes.status === 403 ||
    htmlRes.status === 429 ||
    htmlRes.status === 503 ||
    /just a moment|cf-mitigated|access denied|captcha|robot check/i.test(head);

  const noJsWords = htmlRes.ok && !wafBlocked ? stripWords(htmlRes.text) : 0;
  const supportsMarkdown =
    mdRes.ok &&
    mdRes.status >= 200 &&
    mdRes.status < 300 &&
    (/text\/markdown/i.test(mdRes.contentType) ||
      (/text\/plain/i.test(mdRes.contentType) && !/^<!doctype html|^<html/i.test(mdRes.text.trim())));

  const hasLlmsTxt =
    llmsRes.ok &&
    llmsRes.status === 200 &&
    llmsRes.bytes > 20 &&
    !/text\/html/i.test(llmsRes.contentType);

  const hasUcp = ucpRes.ok && ucpRes.status === 200 && /json/i.test(ucpRes.contentType);
  const hasA2a = a2aRes.ok && a2aRes.status === 200 && /json/i.test(a2aRes.contentType);

  const jsonld = htmlRes.ok && !wafBlocked ? extractJsonLdSummary(htmlRes.text) : { count: 0, types: [], name: null, price: null, currency: null, availability: null, rating: null };
  const slim = htmlRes.ok && !wafBlocked ? trySlimdom(htmlRes.text, htmlRes.url) : null;

  const productName =
    (slim?.commerce?.name || null) ||
    jsonld.name ||
    extractTitle(htmlRes.text) ||
    host;

  const price =
    (slim?.commerce?.price ? Number(String(slim.commerce.price).replace(/[^0-9.]/g, "")) || null : null) ||
    jsonld.price;
  const currency = slim?.commerce?.currency || jsonld.currency || null;
  const availability = slim?.commerce?.availability || jsonld.availability || null;
  const rating = (slim?.commerce?.rating ? Number(slim.commerce.rating) : null) || jsonld.rating;

  const catalogCount = Array.isArray(slim?.catalog) ? slim.catalog.length : 0;
  const actionCount = slim ? (slim.buttons?.length || 0) + (slim.inputs?.length || 0) : 0;
  const tokenSavedPct = slim?.stats?.saved_pct ?? (supportsMarkdown && htmlRes.bytes > 0 ? Math.round((1 - mdRes.bytes / htmlRes.bytes) * 100) : null);

  const frictions = [];
  if (wafBlocked) frictions.push(htmlRes.status ? `BLOCKED_HTTP_${htmlRes.status}` : `NETWORK_${htmlRes.error || "ERR"}`);
  else {
    if (noJsWords < 25) frictions.push("JS_SHELL");
    if (jsonld.count === 0) frictions.push("MISSING_JSONLD");
    if (kind === "commerce" && price === null && catalogCount === 0) frictions.push("MISSING_PRICE");
    if (!hasLlmsTxt) frictions.push("NO_LLMS_TXT");
    if (kind === "sdk" && !supportsMarkdown) frictions.push("NO_TEXT_MARKDOWN");
    if (!hasUcp && kind === "commerce") frictions.push("NO_UCP_MANIFEST");
  }

  return {
    url: normalized,
    host,
    kind,
    reachable: !wafBlocked && htmlRes.status >= 200 && htmlRes.status < 400,
    httpStatus: htmlRes.status,
    latencyMs: htmlRes.ms,
    rawBytes: htmlRes.bytes,
    noJsWords,
    extractor: slim ? "slimdom-rust" : "builtin-html",
    productName,
    price,
    currency,
    availability,
    rating,
    catalogCount,
    actionCount,
    tokenSavedPct,
    protocols: {
      jsonLd: jsonld.count > 0,
      jsonLdTypes: jsonld.types.slice(0, 6),
      textMarkdown: supportsMarkdown,
      llmsTxt: hasLlmsTxt,
      llmsTxtStatus: llmsRes.status,
      llmsTxtState: classifyProbeState(llmsRes, hasLlmsTxt),
      ucp: hasUcp,
      ucpStatus: ucpRes.status,
      ucpState: classifyProbeState(ucpRes, hasUcp),
      a2aAgentCard: hasA2a,
      a2aAgentCardStatus: a2aRes.status,
      a2aAgentCardState: classifyProbeState(a2aRes, hasA2a),
    },
    frictions,
  };
}
