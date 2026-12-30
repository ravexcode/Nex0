import LegalDocument from "@/components/legal/legal-document";

export default function TermsPage() {
  return (
    <LegalDocument title="Terms of Service" updated="December 29, 2026">
      <section>
        <h2>Using NexZero</h2>
        <p>
          These terms cover access to NexZero, the project workspace for issues, kanban boards, calendars, diagrams, flowcharts, to-do lists, and AI tools. By creating an account or using the service, you agree to these terms.
        </p>
      </section>
      <section>
        <h2>Accounts</h2>
        <p>
          You are responsible for the account you create and for the activity in projects you own. Keep your password private. You can change your display name, upload a profile picture on a Pro plan or higher, and delete the account from Settings.
        </p>
      </section>
      <section>
        <h2>Projects and content</h2>
        <p>
          You keep the rights to the project content you add. You give NexZero permission to store and show that content so the workspace can run. Private projects stay hidden from public profiles and do not accept new members.
        </p>
      </section>
      <section>
        <h2>Plans</h2>
        <p>
          Free, Pro, Max, and Ultra plans change which features are available, including GitHub connection, private projects, profile pictures, and Slack. Plan prices shown in the product are the prices for that plan. A paid plan lasts 30 days from the recorded payment unless it is renewed. On a Team, the team lead pays the plans of every member in one invoice, with a 20% discount, and receives that invoice.
        </p>
      </section>
      <section>
        <h2>Acceptable use</h2>
        <ul>
          <li>Do not use NexZero to break the law or to access another person’s account or private project.</li>
          <li>Do not upload malware or content you do not have the right to store.</li>
          <li>Do not overload the service or interfere with other workspaces.</li>
        </ul>
      </section>
      <section>
        <h2>AI and connected services</h2>
        <p>
          AI features can use a key you provide or a paid model path. GitHub and Slack connections send the data those features need to the connected service. When a live token is not configured, the local workspace uses a mock for GitHub issues and Slack messages.
        </p>
      </section>
      <section>
        <h2>License</h2>
        <p>
          The NexZero source is offered under the NexZero Community License. Read the <a href="/legal/license">license</a> before you copy, host, or reuse the software.
        </p>
      </section>
      <section>
        <h2>Contact</h2>
        <p>
          Questions about these terms can go to <a href="mailto:contact@ravexcode.com">contact@ravexcode.com</a>.
        </p>
      </section>
    </LegalDocument>
  );
}
