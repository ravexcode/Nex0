import Link from "next/link";

import LegalDocument from "@/components/legal/legal-document";
import { H2 } from "@/components/docs/heading";

export default function TermsPage() {
  return (
    <LegalDocument title="Terms of Service" updated="December 30, 2026" current="/legal/tos"
    toc={[
      { id: "agreement", title: "1. Agreement" },
      { id: "accounts", title: "2. Accounts" },
      { id: "your-content", title: "3. Your content" },
      { id: "plans-and-payments", title: "4. Plans and payments" },
      { id: "acceptable-use", title: "5. Acceptable use" },
      { id: "ai-mcp-and-connected-services", title: "6. AI, MCP and connected services" },
      { id: "availability", title: "7. Availability" },
      { id: "liability", title: "8. Liability" },
      { id: "ending-the-service", title: "9. Ending the service" },
      { id: "source-code-and-license", title: "10. Source code and license" },
      { id: "changes-to-these-terms", title: "11. Changes to these terms" },
      { id: "contact", title: "12. Contact" },
    ]}>
      <section>
        <H2 id="agreement">1. Agreement</H2>
        <p>
          These terms cover your use of Ravexzero, the project workspace for issues, kanban boards, calendars, diagrams, flowcharts, to-do lists, AI tools and the Ravexzero MCP server. By creating an account or using the service you agree to them. If you use Ravexzero for an organization, you accept them on its behalf.
        </p>
      </section>

      <section>
        <H2 id="accounts">2. Accounts</H2>
        <p>
          You must be at least 16 years old. Keep your password and MCP tokens private; you are responsible for activity in your account and in projects you own. You can delete your account at any time from Settings.
        </p>
      </section>

      <section>
        <H2 id="your-content">3. Your content</H2>
        <p>
          You keep all rights to what you add to Ravexzero. You give us permission to store, process and display it only as needed to run the service for you and the members you invite. Private projects stay hidden from public profiles.
        </p>
      </section>

      <section>
        <H2 id="plans-and-payments">4. Plans and payments</H2>
        <ul>
          <li>Free, Plus, Pro and Ultra plans unlock different features, listed on the <Link href="/pricing">pricing page</Link>.</li>
          <li>Each payment unlocks a plan for 30 days. Plans do not renew automatically; when the period ends the account returns to Free unless you pay again.</li>
          <li>On a team, the lead pays every member&apos;s plan in one invoice with a 20% discount and is the only one who receives the invoice.</li>
          <li>Payments are processed by Stripe; we never store your card or bank details. Prices are in US dollars and may include taxes where required.</li>
          <li>Payments are not refundable once the plan is active, except where the law requires it. If something went wrong, write to us and we will look at it.</li>
          <li>Prices can change. A change never affects a period you already paid for.</li>
        </ul>
      </section>

      <section>
        <H2 id="acceptable-use">5. Acceptable use</H2>
        <ul>
          <li>Do not break the law or help others do so.</li>
          <li>Do not access accounts or private projects that are not yours.</li>
          <li>Do not upload malware or content you have no right to store.</li>
          <li>Do not overload, scrape or disrupt the service, including through the API or MCP server.</li>
          <li>Do not resell access to Ravexzero.</li>
        </ul>
        <p>We may suspend accounts that break these rules. When possible we warn you first.</p>
      </section>

      <section>
        <H2 id="ai-mcp-and-connected-services">6. AI, MCP and connected services</H2>
        <p>
          AI output can be wrong; review it before you rely on it. Included AI models have a usage limit per 30-day period that depends on your plan; when you reach it you can upgrade or keep using your own provider key. When you use your own provider key, that provider&apos;s terms also apply. AI clients you connect through MCP act with your permissions, and you are responsible for what they do in your workspace. GitHub and Slack receive the data their features need once you connect them.
        </p>
      </section>

      <section>
        <H2 id="availability">7. Availability</H2>
        <p>
          We work to keep Ravexzero running and your data safe, but the service is provided as is, without guarantees of uptime or fitness for a particular purpose. Features may change as the product evolves; we announce significant changes in the <Link href="/insiders/changelog">changelog</Link>.
        </p>
      </section>

      <section>
        <H2 id="liability">8. Liability</H2>
        <p>
          To the extent the law allows, Ravexzero and Ravexcode are not liable for indirect or consequential damages, lost profits or lost data. Our total liability for any claim is limited to what you paid us in the 12 months before it.
        </p>
      </section>

      <section>
        <H2 id="ending-the-service">9. Ending the service</H2>
        <p>
          You can stop using Ravexzero and delete your account at any time. We may end or suspend access for serious or repeated breaches of these terms. Sections 3, 8 and 10 survive termination.
        </p>
      </section>

      <section>
        <H2 id="source-code-and-license">10. Source code and license</H2>
        <p>
          The Ravexzero source is offered under the <Link href="/legal/license">Ravexzero Community License</Link>. Read it before you copy, host or reuse the software.
        </p>
      </section>

      <section>
        <H2 id="changes-to-these-terms">11. Changes to these terms</H2>
        <p>
          When these terms change we update the date above. Significant changes are announced in the product or by email before they take effect. Continuing to use Ravexzero after that means you accept them.
        </p>
      </section>

      <section>
        <H2 id="contact">12. Contact</H2>
        <p>
          Questions about these terms: <a href="mailto:contact@ravexcode.com">contact@ravexcode.com</a>. Personal data is covered by the <Link href="/legal/privacy-policy">Privacy Policy</Link>.
        </p>
      </section>
    </LegalDocument>
  );
}
