import LegalDocument from "@/components/legal/legal-document";

export default function PrivacyPolicyPage() {
  return (
    <LegalDocument title="Privacy Policy" updated="December 29, 2026">
      <section>
        <h2>What this policy covers</h2>
        <p>
          This policy explains what NexZero stores when you use the workspace, why it is stored, and how you can change or delete it.
        </p>
      </section>
      <section>
        <h2>Data we store</h2>
        <ul>
          <li>Account details: email, display name, password hash or local password record, plan, and profile picture when you upload one.</li>
          <li>Workspace data: projects, members, issues, kanban cards, calendar events, diagrams, flowcharts, and to-do lists.</li>
          <li>Connection data: the GitHub repository and Slack channel you connect to a project.</li>
          <li>AI provider settings you save, including API keys, which are encrypted before storage.</li>
          <li>Support messages you send through the bug and suggestion forms.</li>
          <li>Payment records needed to show your plan: plan name and payment date.</li>
        </ul>
      </section>
      <section>
        <h2>How the data is used</h2>
        <p>
          NexZero uses this data to sign you in, show your projects, enforce plan limits, and run the features you open. We do not sell account data.
        </p>
      </section>
      <section>
        <h2>Local development</h2>
        <p>
          When the app runs against the local store, account and project data stay in a local file on that machine. Uploaded profile pictures stay in the local uploads folder. GitHub and Slack use a local mock unless a live token is set.
        </p>
      </section>
      <section>
        <h2>Sharing</h2>
        <p>
          Project members can see the projects they belong to. A private project is omitted from public profiles. Issue text is encrypted at rest and decrypted for members who open the issue. Connected GitHub and Slack services receive only the data required for that connection.
        </p>
      </section>
      <section>
        <h2>Your choices</h2>
        <p>
          You can update your display name and profile picture in Settings, leave a project, or delete your account. Deleting the account removes your profile and removes you from projects you joined.
        </p>
      </section>
      <section>
        <h2>Contact</h2>
        <p>
          Privacy questions can go to <a href="mailto:contact@ravexcode.com">contact@ravexcode.com</a>.
        </p>
      </section>
    </LegalDocument>
  );
}
