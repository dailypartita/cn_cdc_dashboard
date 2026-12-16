import { setTimeout as delay } from "node:timers/promises";

export const CDC_UA =
  process.env.CDC_CRAWL_UA ??
  "cn-cdc-dashboard/0.1 (research archive; non-official structured data)";

/** Fetch HTML with 3 attempts and exponential backoff (1.2s, 2.4s, 4.8s). */
export async function fetchText(url, { retries = 3 } = {}) {
  let lastErr;
  for (let i = 0; i < retries; i++) {
    try {
      const res = await fetch(url, { headers: { "User-Agent": CDC_UA, Accept: "text/html" } });
      if (!res.ok) throw new Error(`${url} -> HTTP ${res.status}`);
      return await res.text();
    } catch (err) {
      lastErr = err;
      await delay(1200 * 2 ** i);
    }
  }
  throw lastErr;
}

/**
 * chinacdc.cn answers a listing page past the last one with HTTP 404 or,
 * since 2026-12, HTTP 403 (nginx). Page 1 is always valid, so callers use
 * this only for pages after the first.
 */
export function isPastLastPage(err) {
  return /HTTP (404|403)\b/.test(String(err?.message ?? err));
}

function githubAnnotation(command, message) {
  if (!process.env.GITHUB_ACTIONS) return;
  const text = String(message).replace(/\r?\n/g, " ");
  console.log(`::${command}::${text}`);
}

export function githubWarning(message) {
  console.warn(message);
  githubAnnotation("warning", message);
}

export function githubError(message) {
  console.error(message);
  githubAnnotation("error", message);
}
