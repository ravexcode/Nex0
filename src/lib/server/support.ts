/**
 * Validation for the public support forms (bug reports and suggestions).
 * The web form, the MCP tools and direct API calls all go through here.
 */

export const SUPPORT_LIMITS = {
  title: 120,
  text: 5000,
  version: 80,
  email: 254,
  url: 2048,
} as const;

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const DATE = /^\d{4}-\d{2}-\d{2}$/;

type Result<T> = { ok: true; data: T } | { ok: false; message: string };

function text(value: unknown) {
  return typeof value === "string" ? value.trim() : "";
}

function checkLength(label: string, value: string, max: number) {
  return value.length > max ? `${label} must be ${max} characters or fewer.` : null;
}

function checkEmail(email: string) {
  if (!email) return null;
  if (email.length > SUPPORT_LIMITS.email || !EMAIL.test(email)) return "Enter a valid email address.";
  return null;
}

function checkUrl(url: string) {
  if (!url) return null;
  if (url.length > SUPPORT_LIMITS.url) return "The screenshot link is too long.";
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") throw new Error();
    return null;
  } catch {
    return "The screenshot link must start with http:// or https://.";
  }
}

function checkDate(date: string) {
  if (!DATE.test(date) || Number.isNaN(Date.parse(`${date}T00:00:00Z`))) return "Enter the date as YYYY-MM-DD.";
  // One day of slack for time zones ahead of the server.
  if (Date.parse(`${date}T00:00:00Z`) > Date.now() + 86_400_000) return "The date cannot be in the future.";
  return null;
}

/** A filled honeypot field means the form was submitted by a bot. */
export function isBot(body: Record<string, unknown>) {
  return text(body.website).length > 0;
}

export interface BugInput {
  title: string;
  description: string;
  steps: string;
  version: string;
  error_date: string;
  email: string | null;
  screenshot_url: string | null;
}

export function parseBug(body: Record<string, unknown>): Result<BugInput> {
  const data = {
    title: text(body.title),
    description: text(body.description),
    steps: text(body.steps),
    version: text(body.version),
    error_date: text(body.error_date),
    email: text(body.email),
    screenshot_url: text(body.screenshot_url),
  };

  if (!data.title || !data.description || !data.steps || !data.version || !data.error_date) {
    return { ok: false, message: "Fill in the summary, what happened, the steps, the version and the date." };
  }

  const error =
    checkLength("The summary", data.title, SUPPORT_LIMITS.title) ??
    checkLength("What happened", data.description, SUPPORT_LIMITS.text) ??
    checkLength("The steps", data.steps, SUPPORT_LIMITS.text) ??
    checkLength("The version", data.version, SUPPORT_LIMITS.version) ??
    checkDate(data.error_date) ??
    checkEmail(data.email) ??
    checkUrl(data.screenshot_url);
  if (error) return { ok: false, message: error };

  return {
    ok: true,
    data: { ...data, email: data.email || null, screenshot_url: data.screenshot_url || null },
  };
}

export interface SuggestionInput {
  title: string;
  description: string;
  email: string | null;
}

export function parseSuggestion(body: Record<string, unknown>): Result<SuggestionInput> {
  const data = {
    title: text(body.title),
    description: text(body.description),
    email: text(body.email),
  };

  if (!data.title || !data.description) {
    return { ok: false, message: "Fill in the title and the details." };
  }

  const error =
    checkLength("The title", data.title, SUPPORT_LIMITS.title) ??
    checkLength("The details", data.description, SUPPORT_LIMITS.text) ??
    checkEmail(data.email);
  if (error) return { ok: false, message: error };

  return { ok: true, data: { ...data, email: data.email || null } };
}
