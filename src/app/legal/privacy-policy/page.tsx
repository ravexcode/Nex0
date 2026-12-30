import LegalDocument from "@/components/legal/legal-document";
import { H2 } from "@/components/docs/heading";

export default function PrivacyPolicyPage() {
  return (
    <LegalDocument title="Privacy Policy" updated="December 30, 2026" current="/legal/privacy-policy"
    toc={[
      { id: "summary", title: "Summary" },
      { id: "data-we-store", title: "Data we store" },
      { id: "how-we-use-it", title: "How we use it" },
      { id: "security", title: "Security" },
      { id: "who-processes-your-data", title: "Who processes your data" },
      { id: "cookies-and-local-storage", title: "Cookies and local storage" },
      { id: "sharing-and-visibility", title: "Sharing and visibility" },
      { id: "retention", title: "Retention" },
      { id: "your-rights", title: "Your rights" },
      { id: "self-hosted-installs", title: "Self-hosted installs" },
      { id: "minimum-age", title: "Minimum age" },
      { id: "changes", title: "Changes" },
      { id: "contact", title: "Contact" },
    ]}>
      <section>
        <H2 id="summary">Summary</H2>
        <p>
          Ravexzero stores what it needs to run your workspace and nothing more. We do not sell your data, we do not show ads, and we do not use your projects to train AI models. This policy explains what we store, why, who else processes it, and how to change or delete it.
        </p>
      </section>

      <section>
        <H2 id="data-we-store">Data we store</H2>
        <ul>
          <li><strong>Account:</strong> email, display name, sign-in method (email or GitHub), plan, and the link to your profile picture if you have one.</li>
          <li><strong>Workspace:</strong> projects, members and roles, issues, kanban cards, calendar events, database diagrams, flowcharts and to-do lists.</li>
          <li><strong>Connections:</strong> the GitHub repository and Slack channel you connect to a project.</li>
          <li><strong>AI:</strong> the providers and API keys you save, your AI chat sessions, and for the included models a usage record per request (model, cost and time) used to apply your plan&apos;s limits. If you dictate a message, your browser turns the speech into text and may send the audio to its vendor&apos;s speech service (Chrome uses Google&apos;s); the audio does not go to Ravexzero&apos;s servers.</li>
          <li><strong>MCP:</strong> the AI clients you authorize, their OAuth grants, and the personal MCP tokens you create.</li>
          <li><strong>Payments:</strong> plan, amount, payment date and, for teams, which members a payment covers. Your card or bank details go straight to Stripe. They never reach our servers and we never store them.</li>
          <li><strong>Support:</strong> bug reports and suggestions you send, including the optional email, screenshot link and browser details.</li>
        </ul>
      </section>

      <section>
        <H2 id="how-we-use-it">How we use it</H2>
        <ul>
          <li>Sign you in and keep you signed in.</li>
          <li>Show your projects to you and the members you invite.</li>
          <li>Apply plan limits and process payments.</li>
          <li>Send the emails you trigger, such as project invites and receipts.</li>
          <li>Answer support requests and fix bugs.</li>
          <li>Measure page performance and usage in aggregate to improve the product.</li>
        </ul>
      </section>

      <section>
        <H2 id="security">Security</H2>
        <p>
          Traffic is encrypted with HTTPS. Issue contents and saved AI provider keys are encrypted at rest with AES-256-GCM and decrypted only for members who open them.
        </p>
      </section>

      <section>
        <H2 id="who-processes-your-data">Who processes your data</H2>
        <p>We use these services to run Ravexzero. Each receives only the data its job needs.</p>
        <ul>
          <li><strong>Supabase:</strong> database and authentication.</li>
          <li><strong>Vercel:</strong> hosting, plus Web Analytics and Speed Insights, which collect anonymous, aggregated page data without cookies.</li>
          <li><strong>Stripe:</strong> payments. It receives your email, what you buy and the payment details you enter. For a team invoice it also receives the members&apos; names. On the checkout page, Stripe&apos;s script also collects device and usage data to prevent fraud.</li>
          <li><strong>Resend:</strong> transactional email.</li>
          <li><strong>OpenRouter:</strong> the AI models included with paid plans.</li>
          <li><strong>AI providers you choose:</strong> when you use your own key, your prompts go to that provider under its own terms.</li>
          <li><strong>GitHub and Slack:</strong> only when you connect them to a project.</li>
          <li><strong>AI clients you connect through MCP:</strong> they receive the workspace data they request with your permission.</li>
        </ul>
      </section>

      <section>
        <H2 id="cookies-and-local-storage">Cookies and local storage</H2>
        <p>
          We use two first-party cookies, <code>token</code> and <code>refresh</code>, to keep you signed in. They expire after three days or when you sign out. Local storage holds a cached copy of your profile and interface preferences on your device. The checkout page loads Stripe&apos;s script, which may set its own cookies to prevent fraud. There are no advertising or tracking cookies.
        </p>
      </section>

      <section>
        <H2 id="sharing-and-visibility">Sharing and visibility</H2>
        <p>
          Members can see the projects they belong to. Public profiles list your public projects only; private projects are never shown. We do not sell or rent personal data, and we disclose it to authorities only when the law requires it.
        </p>
      </section>

      <section>
        <H2 id="retention">Retention</H2>
        <p>
          We keep your data while your account exists. Deleting your account removes your profile and your membership in other projects. Payment records may be kept longer when tax or accounting law requires it. Support requests are kept until they are resolved and then may be kept for reference.
        </p>
      </section>

      <section>
        <H2 id="your-rights">Your rights</H2>
        <p>
          You can update your name and picture in Settings, leave any project, and delete your account at any time. You can also ask us for a copy of your data or for its correction or deletion by writing to <a href="mailto:contact@ravexcode.com">contact@ravexcode.com</a>. We answer within 30 days.
        </p>
      </section>

      <section>
        <H2 id="self-hosted-installs">Self-hosted installs</H2>
        <p>
          If you run Ravexzero yourself, this policy does not apply to your install. With the local store, account and project data stay in a file on that machine, and GitHub and Slack use a local mock unless you set live tokens.
        </p>
      </section>

      <section>
        <H2 id="minimum-age">Minimum age</H2>
        <p>Ravexzero is not meant for anyone under 16, and we do not knowingly collect their data. If you believe someone under 16 has an account, write to us and we will delete it.</p>
      </section>

      <section>
        <H2 id="changes">Changes</H2>
        <p>
          When this policy changes we update the date above. Significant changes are announced in the product or by email before they take effect.
        </p>
      </section>

      <section>
        <H2 id="contact">Contact</H2>
        <p>
          Privacy questions: <a href="mailto:contact@ravexcode.com">contact@ravexcode.com</a>.
        </p>
      </section>
    </LegalDocument>
  );
}
