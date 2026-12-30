import type { Metadata } from "next";
import Link from "next/link";

import DocsShell from "@/components/docs/shell";
import CodeBlock from "@/components/docs/code-block";
import { H2 } from "@/components/docs/heading";

export const metadata: Metadata = {
  title: "Self-hosting",
  description: "Run Ravexzero locally with the JSON store, or connect Supabase, Stripe and other services.",
  alternates: { canonical: "/insiders/self-hosting" },
};

const ENV: [string, string][] = [
  ["SUPABASE_URL, SUPABASE_KEY", "Database and auth. The placeholder dburl turns on the local store."],
  ["RAVEXZERO_LOCAL_STORE", "Set to 1 to force the local JSON store."],
  ["CRYPTO_SK", "At least 32 characters. Encrypts issues and stored AI keys."],
  ["MCP_OAUTH_SECRET", "Optional. Signs MCP OAuth tokens; falls back to CRYPTO_SK."],
  ["NEXT_PUBLIC_SITE_URL", "Public URL for metadata, the sitemap and the MCP endpoint."],
  ["STRIPE_SK, WH_STRIPE", "Stripe checkout and webhook."],
  ["NEXT_PUBLIC_STRIPE_PK", "Optional. Stripe publishable key, set at build time. Turns on the in-app checkout; without it payments open Stripe's hosted page."],
  ["RESEND_API_KEY", "Invite and receipt email. Leave unset to skip sending."],
  ["OPENROUTER_API_KEY", "Included AI models for paid plans."],
  ["GITHUB_TOKEN", "Live GitHub issues. Without it a local mock is used."],
  ["SLACK_BOT_TOKEN", "Live Slack. Without it a local mock is used."],
];

export default function SelfHostingPage() {
  return (
    <DocsShell
    current="/insiders/self-hosting"
    title="Self-hosting"
    lead="Run Ravexzero on your own machine for development, learning or personal use."
    source="src/app/insiders/self-hosting/page.tsx"
    toc={[
      { id: "requirements", title: "Requirements" },
      { id: "run", title: "Run it locally" },
      { id: "environment", title: "Environment" },
      { id: "docker", title: "Docker" },
      { id: "license", title: "License" },
    ]}>
      <p>The source lives at <a href="https://github.com/ravexcode/nexzero" target="_blank" rel="noopener noreferrer">github.com/ravexcode/nexzero</a>.</p>

      <H2 id="requirements">Requirements</H2>
      <ul>
        <li>Node.js 22 or newer</li>
        <li>pnpm</li>
      </ul>

      <H2 id="run">Run it locally</H2>
      <CodeBlock code={`git clone https://github.com/ravexcode/nexzero\ncd nexzero\npnpm install\ncp example.env .env\npnpm dev`} />
      <p>The app runs at <code>http://localhost:7000</code>. With the placeholder values in <code>example.env</code> it uses a local JSON store in <code>.data/local-store.json</code>. Sign in with <code>local@ravexzero.dev</code> and the password <code>local-dev</code>.</p>

      <H2 id="environment">Environment</H2>
      <table>
        <thead><tr><th scope="col">Variable</th><th scope="col">Purpose</th></tr></thead>
        <tbody>
          {ENV.map(([name, purpose]) => (
            <tr key={name}><td><code>{name}</code></td><td>{purpose}</td></tr>
          ))}
        </tbody>
      </table>
      <p>The full list is in the <a href="https://github.com/ravexcode/nexzero#environment" target="_blank" rel="noopener noreferrer">README</a>.</p>

      <H2 id="docker">Docker</H2>
      <CodeBlock code={`docker build -t ravexzero .\ndocker run --env-file .env -p 7000:7000 ravexzero`} />

      <H2 id="license">License</H2>
      <p>Personal and educational use is allowed. Hosting Ravexzero for others or using it commercially needs a commercial license. Read the <Link href="/legal/license">Ravexzero Community License</Link>.</p>
    </DocsShell>
  );
}
