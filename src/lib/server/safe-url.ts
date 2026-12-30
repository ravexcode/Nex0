import { lookup } from "node:dns/promises";
import net from "node:net";

/**
 * Guards server-side fetches to user-supplied URLs (custom AI providers).
 * Blocks loopback, private, link-local and cloud metadata addresses so a
 * user cannot make the server reach internal services (SSRF).
 *
 * Private addresses are allowed outside production, or when
 * ALLOW_PRIVATE_AI_URLS=true (self-hosted installs with a local Ollama).
 *
 * Note: this resolves DNS once before the request; it does not stop DNS
 * rebinding between the check and the fetch.
 */

function privateAllowed() {
  return process.env.ALLOW_PRIVATE_AI_URLS === "true" || process.env.NODE_ENV !== "production";
}

function isPrivateIPv4(ip: string) {
  const [a, b] = ip.split(".").map(Number);
  return (
    a === 0 ||
    a === 10 ||
    a === 127 ||
    (a === 100 && b >= 64 && b <= 127) ||
    (a === 169 && b === 254) ||
    (a === 172 && b >= 16 && b <= 31) ||
    (a === 192 && b === 168) ||
    (a === 198 && (b === 18 || b === 19)) ||
    a >= 224
  );
}

function isPrivateIPv6(ip: string) {
  const lower = ip.toLowerCase();
  if (lower === "::" || lower === "::1") return true;
  if (lower.startsWith("fc") || lower.startsWith("fd")) return true;
  if (/^fe[89ab]/.test(lower)) return true;
  const mapped = lower.match(/^::ffff:(\d+\.\d+\.\d+\.\d+)$/);
  if (mapped) return isPrivateIPv4(mapped[1]);
  return false;
}

export function isPrivateAddress(ip: string) {
  if (net.isIPv4(ip)) return isPrivateIPv4(ip);
  if (net.isIPv6(ip)) return isPrivateIPv6(ip);
  return true;
}

export type SafeUrlResult = { ok: true; url: URL } | { ok: false; message: string };

export async function checkOutboundUrl(raw: string | null | undefined): Promise<SafeUrlResult> {
  if (!raw) return { ok: false, message: "URL is required" };

  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    return { ok: false, message: "Invalid URL" };
  }

  if (url.protocol !== "http:" && url.protocol !== "https:") {
    return { ok: false, message: "Only http and https URLs are allowed" };
  }
  if (url.username || url.password) {
    return { ok: false, message: "URLs with credentials are not allowed" };
  }

  if (privateAllowed()) return { ok: true, url };

  const host = url.hostname.replace(/^\[|\]$/g, "");
  let addresses: string[];
  try {
    addresses = net.isIP(host)
      ? [host]
      : (await lookup(host, { all: true })).map((entry) => entry.address);
  } catch {
    return { ok: false, message: "Could not resolve host" };
  }

  if (addresses.length === 0 || addresses.some(isPrivateAddress)) {
    return { ok: false, message: "Private or internal addresses are not allowed" };
  }

  return { ok: true, url };
}
