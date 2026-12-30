"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import SideBar from "@/components/dashboard/sidebar";
import { SettingsSkeleton } from "@/components/screens/skeletons";
import AiProvidersSettings from "@/components/settings/ai-providers-settings";
import TeamSettings from "@/components/settings/team-settings";
import {
  SettingsActions,
  SettingsPanel,
  SettingsRow,
  SettingsShell,
  settingsControlClass,
} from "@/components/settings/settings-shell";
import SnackBar, { showSnackbar } from "@/components/ui/snackbar";
import { UserData } from "@/types/user.types";
import { getSessionStr, logOut } from "@/services/session.service";
import { getUser } from "@/modules/user.module";
import { apiFetch } from "@/utils/http";
import { planName } from "@/utils/plans";

type PaymentRow = { plan?: string; paid_at?: string; payment_type?: string };

const SECTIONS = [
  { id: "profile", label: "Profile" },
  { id: "providers", label: "AI providers" },
  { id: "mcp", label: "MCP" },
  { id: "support", label: "Support" },
  { id: "billing", label: "Billing" },
  { id: "team", label: "Team" },
  { id: "danger", label: "Danger zone" },
];

export default function ConfigurationPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [user, setUserData] = useState<UserData>();
  const [pickedSection, setPickedSection] = useState("profile");
  const requestedSection = searchParams.get("section");
  const section = requestedSection && SECTIONS.some((item) => item.id === requestedSection)
    ? requestedSection
    : pickedSection;
  const [username, setUsername] = useState("");
  const [savingName, setSavingName] = useState(false);
  const [payments, setPayments] = useState<PaymentRow[] | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState("");
  const [deleting, setDeleting] = useState(false);
  const snackbar = useRef(null);

  useEffect(() => {
    async function get() {
      const data = await getUser(router);
      setUserData(data!);
      setUsername(data?.name ?? "");
    }
    get();
  }, [router]);

  async function saveUsername() {
    const token = getSessionStr();
    if (!token || !user || !username.trim()) {
      showSnackbar("Enter a display name.", "warn", snackbar);
      return;
    }
    setSavingName(true);
    const response = await apiFetch("/api/users/update", {
      method: "PUT",
      token,
      body: { name: username.trim(), avatar_url: user.avatar_url ?? "" },
    });
    setSavingName(false);
    if (response.status >= 400) {
      showSnackbar("The display name could not be saved. Try again.", "critic", snackbar);
      return;
    }
    window.localStorage.removeItem("user");
    setUserData({ ...user, name: username.trim() });
    showSnackbar("Display name saved.", "valid", snackbar);
  }

  async function loadPayments() {
    const token = getSessionStr();
    if (!token) return;
    const response = await apiFetch("/api/users/me", { method: "GET", token });
    setPayments(Array.isArray(response.data.payments) ? response.data.payments : []);
  }

  async function deleteAccount() {
    const token = getSessionStr();
    if (!token || !user || deleteConfirm !== user.email) return;
    setDeleting(true);
    const response = await apiFetch("/api/users/delete", { method: "DELETE", token });
    setDeleting(false);
    if (response.status >= 400) {
      showSnackbar("The account could not be deleted. Try again.", "critic", snackbar);
      return;
    }
    logOut(router);
  }

  if (!user) return <SettingsSkeleton />;

  const nameDirty = username.trim() !== user.name;

  return (
    <div className="app-shell relative h-dvh overflow-hidden">
      <SnackBar ref={snackbar} />
      <SideBar user={user} />
      <main id="content" className="relative z-3 h-[calc(100dvh-3.5rem)] w-full overflow-auto md:h-dvh">
        <SettingsShell
          title="Settings"
          description="Your account, AI providers, MCP, support, billing, and team."
          sections={SECTIONS}
          active={section}
          onSelect={(id) => {
            setPickedSection(id);
            router.replace(`/settings?section=${id}`);
          }}>
          {section === "profile" && (
            <form
              onSubmit={(event) => {
                event.preventDefault();
                void saveUsername();
              }}>
              <SettingsPanel title="Profile" description="How you appear in NexZero.">
                <SettingsRow
                  title="Profile photo"
                  description="PNG, JPEG, or WebP. Available on Pro and higher."
                  htmlFor="profile-photo">
                  <div className="flex items-center gap-3">
                    {user.avatar_url ? (
                      <Image
                        src={user.avatar_url}
                        alt={`${user.name} profile picture`}
                        width={48}
                        height={48}
                        className="h-12 w-12 rounded-full object-cover"
                      />
                    ) : (
                      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-surface-active text-lg font-medium text-text">
                        {user.name.slice(0, 1)}
                      </div>
                    )}
                    <label className="inline-flex min-h-10 cursor-pointer items-center rounded-md border border-border px-3 text-sm text-text hover:bg-surface-hover">
                      Upload
                      <input
                        id="profile-photo"
                        type="file"
                        accept="image/png,image/jpeg,image/webp"
                        className="sr-only"
                        onChange={async (event) => {
                          const file = event.target.files?.[0];
                          const token = getSessionStr();
                          if (!file || !token) return;
                          const { uploadAvatarRequest } = await import("@/client/features");
                          const response = await uploadAvatarRequest(token, file);
                          if (response.status < 400 && response.data.avatar_url) {
                            setUserData({ ...user, avatar_url: response.data.avatar_url });
                            window.localStorage.removeItem("user");
                            showSnackbar("Profile picture saved.", "valid", snackbar);
                          } else {
                            showSnackbar(response.data?.message ?? "Profile pictures need a Pro plan or higher.", "warn", snackbar);
                          }
                        }}
                      />
                    </label>
                  </div>
                </SettingsRow>
                <SettingsRow
                  title="Username"
                  description="The name shown on your profile and projects."
                  htmlFor="display-name">
                  <input
                    id="display-name"
                    name="display-name"
                    autoComplete="nickname"
                    value={username}
                    onChange={(event) => setUsername(event.target.value)}
                    className={settingsControlClass}
                  />
                </SettingsRow>
                <SettingsRow title="Email" description="The address used to sign in. It cannot be changed here.">
                  <p className="w-full text-sm text-text md:text-right">{user.email}</p>
                </SettingsRow>
                <SettingsRow title="Log out" description="End this session on this device.">
                  <button
                    type="button"
                    onClick={() => logOut(router)}
                    className="min-h-10 rounded-md border border-border px-3 text-sm text-text hover:bg-surface-hover">
                    Log out
                  </button>
                </SettingsRow>
                <SettingsActions
                  dirty={nameDirty}
                  saving={savingName}
                  onCancel={() => setUsername(user.name)}
                />
              </SettingsPanel>
            </form>
          )}

          {section === "providers" && (
            <AiProvidersSettings user={user} onUserChange={setUserData} />
          )}

          {section === "mcp" && (
            <SettingsPanel title="MCP connections" description="Connect ChatGPT, Muse, Claude Code, or Grok Bot to this workspace.">
              <SettingsRow title="MCP connections" description="Create a token and copy the server URL for remote MCP clients.">
                <button
                  type="button"
                  onClick={() => router.push("/settings/mcp")}
                  className="min-h-10 rounded-md border border-border px-3 text-sm text-text hover:bg-surface-hover">
                  Open MCP settings
                </button>
              </SettingsRow>
            </SettingsPanel>
          )}

          {section === "support" && (
            <SettingsPanel title="Support" description="Report a problem, suggest a change, or contact the team.">
              <SettingsRow title="Report a bug" description="Send a bug report from this account.">
                <button
                  type="button"
                  onClick={() => router.push("/support/bugs")}
                  className="min-h-10 rounded-md border border-border px-3 text-sm text-text hover:bg-surface-hover">
                  Report a bug
                </button>
              </SettingsRow>
              <SettingsRow title="Make a suggestion" description="Tell us what would make NexZero better.">
                <button
                  type="button"
                  onClick={() => router.push("/support/suggestions")}
                  className="min-h-10 rounded-md border border-border px-3 text-sm text-text hover:bg-surface-hover">
                  Make a suggestion
                </button>
              </SettingsRow>
              <SettingsRow title="Contact us" description="Write to contact@ravexcode.com.">
                <a
                  href="mailto:contact@ravexcode.com"
                  className="inline-flex min-h-10 items-center rounded-md border border-border px-3 text-sm text-text hover:bg-surface-hover">
                  Contact us
                </a>
              </SettingsRow>
            </SettingsPanel>
          )}

          {section === "billing" && (
            <SettingsPanel title="Billing" description="Subscription payments recorded for this account.">
              <SettingsRow title="Subscription payments" description="See the plan and date of each recorded payment.">
                <button
                  type="button"
                  onClick={() => { void loadPayments(); }}
                  className="min-h-10 rounded-md border border-border px-3 text-sm text-text hover:bg-surface-hover">
                  View payments
                </button>
              </SettingsRow>
              {payments && (
                <div className="px-4 py-4 md:px-6">
                  {payments.length === 0 ? (
                    <p className="text-sm text-text-secondary">No payments are recorded for this account.</p>
                  ) : (
                    <ul className="flex flex-col gap-2">
                      {payments.map((payment, index) => (
                        <li key={`${payment.plan}-${payment.paid_at}-${index}`} className="flex justify-between gap-4 text-sm text-text-secondary">
                          <span className="text-text">
                            {planName(payment.plan)}
                            {payment.payment_type === "team" && <span className="text-text-tertiary"> · paid by your team</span>}
                          </span>
                          <time dateTime={payment.paid_at}>{payment.paid_at ? new Date(payment.paid_at).toLocaleDateString() : "Date unavailable"}</time>
                        </li>
                      ))}
                    </ul>
                  )}
                  <Link href="/pricing" className="mt-3 inline-flex text-sm text-text underline underline-offset-2">View plans</Link>
                </div>
              )}
            </SettingsPanel>
          )}

          {section === "team" && <TeamSettings userId={user.id} />}

          {section === "danger" && (
            <form
              onSubmit={(event) => {
                event.preventDefault();
                void deleteAccount();
              }}>
              <SettingsPanel title="Danger zone" description="Deleting the account cannot be undone.">
                <SettingsRow
                  title="Delete account"
                  description={`This deletes the account and removes it from projects. Type ${user.email} to confirm.`}
                  htmlFor="delete-confirm"
                  danger>
                  <input
                    id="delete-confirm"
                    value={deleteConfirm}
                    onChange={(event) => setDeleteConfirm(event.target.value)}
                    autoComplete="off"
                    spellCheck={false}
                    className={settingsControlClass}
                  />
                  <button
                    type="submit"
                    disabled={deleting || deleteConfirm !== user.email}
                    className="min-h-10 rounded-md bg-danger px-3 text-sm font-medium text-white disabled:opacity-50">
                    {deleting ? "Deleting…" : "Delete account"}
                  </button>
                </SettingsRow>
              </SettingsPanel>
            </form>
          )}
        </SettingsShell>
      </main>
    </div>
  );
}
