"use client";

import { useId, useState, useSyncExternalStore } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { CheckIcon } from "lucide-react";

import { submitBugRequest, submitSuggestionRequest } from "@/client/support";

type Kind = "bug" | "suggestion";
type Status = { type: "idle" } | { type: "sending" } | { type: "error"; message: string } | { type: "sent"; kind: Kind };

const LIMITS = { title: 120, text: 5000, version: 80 };

const inputClass =
  "w-full rounded-md border border-border bg-background-secondary px-3 py-2 text-[15px] text-text placeholder:text-text-tertiary/70 transition-colors duration-150 hover:border-border-hover focus:border-text-tertiary focus:outline-none";

function Field({
  label,
  hint,
  optional,
  children,
  id,
}: {
  label: string;
  hint?: string;
  optional?: boolean;
  children: React.ReactNode;
  id: string;
}) {
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="flex items-baseline justify-between text-sm text-text">
        {label}
        {optional && <span className="text-xs text-text-tertiary">Optional</span>}
      </label>
      {children}
      {hint && <p id={`${id}-hint`} className="mt-0! text-xs leading-5 text-text-tertiary">{hint}</p>}
    </div>
  );
}

const noopSubscribe = () => () => {};

/** Today in the visitor's time zone as YYYY-MM-DD. */
function today() {
  const now = new Date();
  return new Date(now.getTime() - now.getTimezoneOffset() * 60_000).toISOString().slice(0, 10);
}

/** Short browser, OS and viewport summary attached to bug reports. */
function environment() {
  const ua = navigator.userAgent;
  const browser =
    /Edg\//.test(ua) ? "Edge" :
    /OPR\//.test(ua) ? "Opera" :
    /Firefox\//.test(ua) ? "Firefox" :
    /Chrome\//.test(ua) ? "Chrome" :
    /Safari\//.test(ua) ? "Safari" : "Unknown browser";
  const os =
    /Windows/.test(ua) ? "Windows" :
    /Android/.test(ua) ? "Android" :
    /iPhone|iPad/.test(ua) ? "iOS" :
    /Mac OS X/.test(ua) ? "macOS" :
    /Linux/.test(ua) ? "Linux" : "Unknown OS";
  return `${browser} on ${os}, ${window.innerWidth}×${window.innerHeight}`;
}

function BugForm({ version: defaultVersion, onSent }: { version: string; onSent: () => void }) {
  const id = useId();
  const [status, setStatus] = useState<Status>({ type: "idle" });
  // Browser-only values come from external stores so the server render stays stable.
  const env = useSyncExternalStore(noopSubscribe, environment, () => "");
  const clientToday = useSyncExternalStore(noopSubscribe, today, () => "");
  const [includeEnv, setIncludeEnv] = useState(true);
  const [form, setForm] = useState({
    title: "",
    description: "",
    expected: "",
    steps: "",
    version: defaultVersion,
    error_date: "",
    email: "",
    screenshot_url: "",
    website: "",
  });

  const set = (key: keyof typeof form) => (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm((prev) => ({ ...prev, [key]: event.target.value }));

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setStatus({ type: "sending" });

    const description = [
      form.description.trim(),
      form.expected.trim() && `Expected: ${form.expected.trim()}`,
      includeEnv && env && `Environment: ${env}`,
    ].filter(Boolean).join("\n\n");

    try {
      const response = await submitBugRequest({
        title: form.title,
        description,
        steps: form.steps,
        version: form.version,
        error_date: form.error_date || clientToday,
        email: form.email,
        screenshot_url: form.screenshot_url,
        website: form.website,
      });

      if (response.status !== 201) {
        setStatus({ type: "error", message: response.data?.message ?? "The report could not be sent. Try again." });
        return;
      }
      onSent();
    } catch {
      setStatus({ type: "error", message: "The report could not be sent. Check your connection and try again." });
    }
  }

  return (
    <form onSubmit={(event) => void submit(event)} className="flex flex-col gap-6" noValidate={false}>
      <Field id={`${id}-title`} label="Summary">
        <input id={`${id}-title`} className={inputClass} value={form.title} onChange={set("title")} maxLength={LIMITS.title} placeholder="Sign-in stays on the login page" required />
      </Field>
      <Field id={`${id}-desc`} label="What happened">
        <textarea id={`${id}-desc`} className={inputClass + " min-h-28 resize-y"} value={form.description} onChange={set("description")} maxLength={LIMITS.text} placeholder="After signing in, the dashboard does not open." required />
      </Field>
      <Field id={`${id}-expected`} label="What you expected" optional>
        <textarea id={`${id}-expected`} className={inputClass + " min-h-20 resize-y"} value={form.expected} onChange={set("expected")} maxLength={1000} placeholder="The dashboard opens." />
      </Field>
      <Field id={`${id}-steps`} label="Steps to reproduce">
        <textarea id={`${id}-steps`} className={inputClass + " min-h-28 resize-y"} value={form.steps} onChange={set("steps")} maxLength={LIMITS.text} placeholder={"1. Open /auth/signin\n2. Enter your email and password\n3. Press Sign in"} required />
      </Field>
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
        <Field id={`${id}-version`} label="Version">
          <input id={`${id}-version`} className={inputClass} value={form.version} onChange={set("version")} maxLength={LIMITS.version} placeholder="0.1.0" required />
        </Field>
        <Field id={`${id}-date`} label="When it happened">
          <input id={`${id}-date`} type="date" className={inputClass + " [color-scheme:dark]"} value={form.error_date || clientToday} onChange={set("error_date")} max={clientToday || undefined} required />
        </Field>
      </div>
      <Field id={`${id}-shot`} label="Screenshot link" optional hint="A public link to an image or video, for example from GitHub, Imgur or Google Drive.">
        <input id={`${id}-shot`} type="url" className={inputClass} value={form.screenshot_url} onChange={set("screenshot_url")} placeholder="https://" aria-describedby={`${id}-shot-hint`} />
      </Field>
      <Field id={`${id}-email`} label="Email" optional hint="Only used to follow up on this report.">
        <input id={`${id}-email`} type="email" autoComplete="email" className={inputClass} value={form.email} onChange={set("email")} placeholder="you@example.com" aria-describedby={`${id}-email-hint`} />
      </Field>

      {env && (
        <label className="flex items-start gap-3 text-sm text-text-secondary">
          <input type="checkbox" checked={includeEnv} onChange={(event) => setIncludeEnv(event.target.checked)} className="mt-1 accent-white" />
          <span>Include browser details: <span className="text-text">{env}</span></span>
        </label>
      )}

      <Honeypot value={form.website} onChange={set("website")} />
      <Submit status={status} label="Send report" />
    </form>
  );
}

function SuggestionForm({ onSent }: { onSent: () => void }) {
  const id = useId();
  const [status, setStatus] = useState<Status>({ type: "idle" });
  const [form, setForm] = useState({ title: "", description: "", email: "", website: "" });

  const set = (key: keyof typeof form) => (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm((prev) => ({ ...prev, [key]: event.target.value }));

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setStatus({ type: "sending" });
    try {
      const response = await submitSuggestionRequest(form);
      if (response.status !== 201) {
        setStatus({ type: "error", message: response.data?.message ?? "The suggestion could not be sent. Try again." });
        return;
      }
      onSent();
    } catch {
      setStatus({ type: "error", message: "The suggestion could not be sent. Check your connection and try again." });
    }
  }

  return (
    <form onSubmit={(event) => void submit(event)} className="flex flex-col gap-6">
      <Field id={`${id}-title`} label="Idea">
        <input id={`${id}-title`} className={inputClass} value={form.title} onChange={set("title")} maxLength={LIMITS.title} placeholder="Due dates on kanban cards" required />
      </Field>
      <Field id={`${id}-desc`} label="Details" hint="What problem does it solve, and how would you use it?">
        <textarea id={`${id}-desc`} className={inputClass + " min-h-36 resize-y"} value={form.description} onChange={set("description")} maxLength={LIMITS.text} aria-describedby={`${id}-desc-hint`} required />
      </Field>
      <Field id={`${id}-email`} label="Email" optional hint="Only used if we have a question about the idea.">
        <input id={`${id}-email`} type="email" autoComplete="email" className={inputClass} value={form.email} onChange={set("email")} placeholder="you@example.com" aria-describedby={`${id}-email-hint`} />
      </Field>
      <Honeypot value={form.website} onChange={set("website")} />
      <Submit status={status} label="Send suggestion" />
    </form>
  );
}

/** Hidden from people and screen readers; bots that fill every field reveal themselves. */
function Honeypot({ value, onChange }: { value: string; onChange: React.ChangeEventHandler<HTMLInputElement> }) {
  return (
    <div aria-hidden className="absolute -left-[9999px] h-px w-px overflow-hidden">
      <label>
        Website
        <input type="text" name="website" tabIndex={-1} autoComplete="off" value={value} onChange={onChange} />
      </label>
    </div>
  );
}

function Submit({ status, label }: { status: Status; label: string }) {
  const sending = status.type === "sending";
  return (
    <div className="flex flex-col gap-3">
      <p role="alert" aria-live="assertive" className="mt-0! text-sm text-danger empty:hidden">
        {status.type === "error" ? status.message : ""}
      </p>
      <button
      type="submit"
      disabled={sending}
      aria-busy={sending || undefined}
      className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-md bg-main px-4 text-sm font-medium text-on-main transition-colors duration-150 hover:bg-main-hover disabled:cursor-wait disabled:opacity-60 sm:w-fit">
        {sending && <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-current/30 border-t-current" aria-hidden />}
        {sending ? "Sending…" : label}
      </button>
    </div>
  );
}

export default function SupportForms({ version }: { version: string }) {
  const router = useRouter();
  const params = useSearchParams();
  const kind: Kind = params.get("type") === "suggestion" ? "suggestion" : "bug";
  const [sent, setSent] = useState<Kind | null>(null);

  function select(next: Kind) {
    setSent(null);
    router.replace(next === "bug" ? "/support" : "/support?type=suggestion", { scroll: false });
  }

  return (
    <div className="mt-5 flex flex-col gap-8">
      <div role="tablist" aria-label="Request type" className="inline-flex w-fit rounded-md border border-border p-1">
        {(["bug", "suggestion"] as const).map((option) => (
          <button
          key={option}
          type="button"
          role="tab"
          aria-selected={kind === option}
          onClick={() => select(option)}
          className={"h-8 rounded-md px-3 text-sm transition-colors duration-150 " + (kind === option ? "bg-surface-active text-text" : "text-text-tertiary hover:text-text")}>
            {option === "bug" ? "Report a bug" : "Suggest an idea"}
          </button>
        ))}
      </div>

      {sent ? (
        <div role="status" className="flex flex-col items-start gap-4 rounded-md border border-border p-6">
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-border">
            <CheckIcon size={16} aria-hidden />
          </span>
          <div className="flex flex-col gap-1">
            <p className="mt-0! text-[15px] font-medium text-text">{sent === "bug" ? "Report received." : "Suggestion received."}</p>
            <p className="mt-0! text-[15px] leading-7 text-text-secondary">
              {sent === "bug"
                ? "Thanks. Every report is read and triaged. If you left an email, we will write back when there is news."
                : "Thanks. Ideas are reviewed for the roadmap. Shipped changes appear in the changelog."}
            </p>
          </div>
          <button type="button" onClick={() => setSent(null)} className="text-sm text-text underline decoration-border-hover underline-offset-4 hover:decoration-text">
            Send another
          </button>
        </div>
      ) : kind === "bug" ? (
        <BugForm key="bug" version={version} onSent={() => setSent("bug")} />
      ) : (
        <SuggestionForm key="suggestion" onSent={() => setSent("suggestion")} />
      )}
    </div>
  );
}
