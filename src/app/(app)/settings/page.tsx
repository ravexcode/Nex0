"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import { usePublishSidebar } from "@/components/layouts/app-frame";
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
import RemoteImage from "@/components/ui/remote-image";
import SnackBar, { showSnackbar } from "@/components/ui/snackbar";
import { updateUserRequest } from "@/client/user";
import { UserData } from "@/types/user.types";
import { getSessionStr, logOut } from "@/services/session.service";
import { getUser } from "@/modules/user.module";
import { apiFetch } from "@/utils/http";
import { IMAGE_URL_ERROR, isImageUrl } from "@/utils/image-url";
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
  usePublishSidebar(user);
  const [pickedSection, setPickedSection] = useState("profile");
  const requestedSection = searchParams.get("section");
  const section = requestedSection && SECTIONS.some((item) => item.id === requestedSection)
    ? requestedSection
    : pickedSection;
  const [username, setUsername] = useState("");
  const [avatarUrl, setAvatarUrl] = useState("");
  const [savingProfile, setSavingProfile] = useState(false);
  const [payments, setPayments] = useState<PaymentRow[] | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState("");
  const [deleting, setDeleting] = useState(false);
  const snackbar = useRef(null);

  useEffect(() => {
    async function get() {
      const data = await getUser(router);
      setUserData(data!);
      setUsername(data?.name ?? "");
      setAvatarUrl(data?.avatar_url ?? "");
    }
    get();
  }, [router]);

  async function saveProfile() {
    const token = getSessionStr();
    if (!token || !user || !username.trim()) {
      showSnackbar("Enter a display name.", "warn", snackbar);
      return;
    }
    const name = username.trim();
    const avatar_url = avatarUrl.trim();
    const avatarChanged = avatar_url !== (user.avatar_url ?? "");
    if (avatarChanged && avatar_url && !isImageUrl(avatar_url)) {
      showSnackbar(IMAGE_URL_ERROR, "warn", snackbar);
      return;
    }
    setSavingProfile(true);
    const response = await updateUserRequest(token, avatarChanged ? { name, avatar_url } : { name });
    setSavingProfile(false);
    if (response.status >= 400) {
      // 400 and 403 explain what to change: the link or the plan.
      const explained = response.status === 400 || response.status === 403;
      showSnackbar(
        (explained && response.data?.message) || "The profile could not be saved. Try again.",
        explained ? "warn" : "critic",
        snackbar,
      );
      return;
    }
    window.localStorage.removeItem("user");
    setUserData({ ...user, name, avatar_url });
    showSnackbar("Profile saved.", "valid", snackbar);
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

  const profileDirty = username.trim() !== user.name || avatarUrl.trim() !== (user.avatar_url ?? "");

  return (
    <>
      <SnackBar ref={snackbar} />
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
                void saveProfile();
              }}>
              <SettingsPanel title="Profile" description="How you appear in Ravexzero.">
                <SettingsRow
                  title="Profile photo"
                  description="A link to an image that starts with https://. Clear it to remove the photo. Available on Plus and higher."
                  htmlFor="profile-photo">
                  <div className="flex w-full items-center gap-3">
                    <RemoteImage
                      src={isImageUrl(avatarUrl.trim()) ? avatarUrl.trim() : null}
                      alt={`${user.name} profile picture`}
                      size={48}
                      className="h-12 w-12 shrink-0 rounded-full object-cover"
                      fallback={
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-surface-active text-lg font-medium text-text">
                          {user.name.slice(0, 1)}
                        </div>
                      }
                    />
                    <input
                      id="profile-photo"
                      inputMode="url"
                      autoComplete="off"
                      spellCheck={false}
                      value={avatarUrl}
                      onChange={(event) => setAvatarUrl(event.target.value)}
                      className={settingsControlClass}
                      placeholder="https://example.com/photo.png"
                    />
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
                  dirty={profileDirty}
                  saving={savingProfile}
                  onCancel={() => {
                    setUsername(user.name);
                    setAvatarUrl(user.avatar_url ?? "");
                  }}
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
              <SettingsRow title="Make a suggestion" description="Tell us what would make Ravexzero better.">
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
    </>
  );
}
