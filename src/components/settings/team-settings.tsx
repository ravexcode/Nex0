"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { LogOutIcon, ReceiptTextIcon, Trash2Icon, UserPlusIcon } from "lucide-react";

import { SettingsPanel, SettingsRow, settingsControlClass } from "@/components/settings/settings-shell";
import SnackBar, { showSnackbar } from "@/components/ui/snackbar";
import { getSessionStr } from "@/services/session.service";
import type { BillingTeamState } from "@/types/billing-team.types";
import { checkoutPath, HAS_EMBEDDED_CHECKOUT } from "@/utils/checkout";
import { apiFetch } from "@/utils/http";
import { PAID_PLANS, PLANS, TEAM_DISCOUNT, planName, teamPriceCents, type PaidPlan } from "@/utils/plans";

const DISCOUNT_LABEL = `${Math.round(TEAM_DISCOUNT * 100)}%`;

const buttonClass =
  "inline-flex min-h-10 cursor-pointer items-center justify-center gap-1.5 rounded-md border border-border px-3 text-sm text-text transition-colors duration-150 hover:bg-surface-hover disabled:cursor-not-allowed disabled:opacity-50";
const primaryButtonClass =
  "inline-flex min-h-10 cursor-pointer items-center justify-center gap-1.5 rounded-md bg-main px-3 text-sm font-medium text-on-main transition-colors duration-150 hover:bg-main-hover disabled:cursor-not-allowed disabled:opacity-50";

function money(cents: number) {
  return `$${(cents / 100).toFixed(2)}`;
}

function PlanSelect({
  value,
  onChange,
  disabled,
  label,
}: {
  value: PaidPlan;
  onChange: (plan: PaidPlan) => void;
  disabled?: boolean;
  label: string;
}) {
  return (
    <select
      aria-label={label}
      value={value}
      disabled={disabled}
      onChange={(event) => onChange(event.target.value as PaidPlan)}
      className={settingsControlClass + " cursor-pointer md:w-32"}>
      {PAID_PLANS.map((plan) => (
        <option key={plan} value={plan}>
          {PLANS[plan].name} · {money(teamPriceCents(plan))}
        </option>
      ))}
    </select>
  );
}

/**
 * Settings > Team. A lead pays every member's plan in one invoice with the
 * team discount; each member keeps their own plan.
 */
export default function TeamSettings({ userId }: { userId: string }) {
  const router = useRouter();
  const snackbar = useRef(null);
  const [state, setState] = useState<BillingTeamState | null>(null);
  const [busy, setBusy] = useState(false);
  const [newName, setNewName] = useState("");
  const [rename, setRename] = useState("");
  const [inviteEmail, setInviteEmail] = useState("");
  const [invitePlan, setInvitePlan] = useState<PaidPlan>("pro");
  const [confirmDelete, setConfirmDelete] = useState(false);

  const apply = useCallback((next: BillingTeamState) => {
    setState(next);
    setRename(next.team?.name ?? "");
  }, []);

  /** Calls the team API and shows its message. Returns true when it worked. */
  const call = useCallback(
    async (url: string, method: string, body?: unknown) => {
      const token = getSessionStr();
      if (!token) {
        router.push("/auth/signin?next=/settings?section=team");
        return false;
      }
      setBusy(true);
      const response = await apiFetch(url, { method, token, body });
      setBusy(false);
      const ok = response.status < 400;
      if (response.data?.message) {
        showSnackbar(response.data.message, ok ? "valid" : "critic", snackbar);
      }
      if (ok && "invites" in (response.data ?? {})) apply(response.data as BillingTeamState);
      return ok ? response.data : false;
    },
    [apply, router],
  );

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const token = getSessionStr();
      if (!token) return;
      const response = await apiFetch("/api/teams", { method: "GET", token });
      if (cancelled) return;
      if (response.status < 400) apply(response.data as BillingTeamState);
      else showSnackbar(response.data?.message ?? "The team could not be loaded.", "critic", snackbar);
    })();
    return () => {
      cancelled = true;
    };
  }, [apply]);

  async function pay() {
    if (HAS_EMBEDDED_CHECKOUT) return router.push(checkoutPath({ kind: "team" }));
    // No publishable key: Stripe's hosted page.
    const data = await call("/api/teams/checkout", "POST");
    if (data?.checkout_link) router.push(data.checkout_link);
  }

  if (!state) {
    return (
      <div role="status" aria-label="Loading team" className="h-48 rounded-xl border border-border bg-surface motion-safe:animate-pulse" />
    );
  }

  const { team, role, members, invoice, invites } = state;

  return (
    <div className="flex flex-col gap-6">
      <SnackBar ref={snackbar} />

      {invites.length > 0 && (
        <SettingsPanel title="Team invites" description="Join a team and its lead pays your plan.">
          {invites.map((invite) => (
            <SettingsRow
              key={invite.team_id}
              title={invite.team_name}
              description={`${invite.lead_name} invited you. The team pays your ${PLANS[invite.plan].name} plan.`}>
              <div className="flex gap-2 md:justify-end">
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => void call("/api/teams/invites", "POST", { team_id: invite.team_id, accept: false })}
                  className={buttonClass}>
                  Decline
                </button>
                <button
                  type="button"
                  disabled={busy || !!team}
                  title={team ? "Leave your current team first" : undefined}
                  onClick={() => void call("/api/teams/invites", "POST", { team_id: invite.team_id, accept: true })}
                  className={primaryButtonClass}>
                  Join
                </button>
              </div>
            </SettingsRow>
          ))}
        </SettingsPanel>
      )}

      {!team && (
        <SettingsPanel
          title="Team"
          description={`Pay the plans of your whole team in one invoice, with ${DISCOUNT_LABEL} off. Each member keeps their own plan.`}>
          <form
            onSubmit={(event) => {
              event.preventDefault();
              if (newName.trim()) void call("/api/teams", "POST", { name: newName.trim() });
            }}>
            <SettingsRow
              title="Create a team"
              description="You become its lead: you invite members, pick each one's plan and receive the invoice."
              htmlFor="team-name">
              <input
                id="team-name"
                value={newName}
                maxLength={80}
                onChange={(event) => setNewName(event.target.value)}
                placeholder="Team name"
                autoComplete="off"
                className={settingsControlClass}
              />
              <button type="submit" disabled={busy || !newName.trim()} className={primaryButtonClass}>
                Create team
              </button>
            </SettingsRow>
          </form>
        </SettingsPanel>
      )}

      {team && role === "member" && (
        <SettingsPanel title={team.name} description={`${team.lead_name} leads this team and pays its invoice.`}>
          {members.map((member) => (
            <SettingsRow
              key={member.user_id}
              title={`Your plan: ${PLANS[member.plan].name}`}
              description={`Paid by the team for 30 days at a time. Current plan: ${planName(member.current_plan)}.`}>
              <button
                type="button"
                disabled={busy}
                onClick={() => void call("/api/teams/members", "DELETE", { user_id: userId })}
                className={buttonClass + " text-danger"}>
                <LogOutIcon size={14} aria-hidden />
                Leave team
              </button>
            </SettingsRow>
          ))}
        </SettingsPanel>
      )}

      {team && role === "lead" && (
        <>
          <SettingsPanel
            title={team.name}
            description={`You lead this team. You pay each active member's plan in one invoice, with ${DISCOUNT_LABEL} off.`}>
            <form
              onSubmit={(event) => {
                event.preventDefault();
                void call("/api/teams", "PATCH", { name: rename.trim() });
              }}>
              <SettingsRow title="Team name" description="Shown to the people you invite." htmlFor="team-rename">
                <input
                  id="team-rename"
                  value={rename}
                  maxLength={80}
                  onChange={(event) => setRename(event.target.value)}
                  autoComplete="off"
                  className={settingsControlClass}
                />
                <button
                  type="submit"
                  disabled={busy || !rename.trim() || rename.trim() === team.name}
                  className={buttonClass}>
                  Save name
                </button>
              </SettingsRow>
            </form>

            <form
              onSubmit={(event) => {
                event.preventDefault();
                void (async () => {
                  const ok = await call("/api/teams/members", "POST", { email: inviteEmail.trim(), plan: invitePlan });
                  if (ok) setInviteEmail("");
                })();
              }}>
              <SettingsRow
                title="Invite a member"
                description="They need a Ravexzero account. They join when they accept, and are billed from then on."
                htmlFor="team-invite-email">
                <input
                  id="team-invite-email"
                  type="email"
                  value={inviteEmail}
                  onChange={(event) => setInviteEmail(event.target.value)}
                  placeholder="name@example.com"
                  autoComplete="off"
                  className={settingsControlClass}
                />
                <div className="flex w-full gap-2">
                  <PlanSelect value={invitePlan} onChange={setInvitePlan} label="Plan for the new member" />
                  <button type="submit" disabled={busy || !inviteEmail.trim()} className={primaryButtonClass + " flex-1"}>
                    <UserPlusIcon size={15} aria-hidden />
                    Invite
                  </button>
                </div>
              </SettingsRow>
            </form>
          </SettingsPanel>

          <SettingsPanel
            title="Members"
            description={`Prices are per 30 days with the team discount. Regular prices: ${PAID_PLANS.map((plan) => `${PLANS[plan].name} $${PLANS[plan].price}`).join(", ")}.`}>
            {members.map((member) => {
              const isLead = member.user_id === team.lead_id;
              return (
                <SettingsRow
                  key={member.user_id}
                  title={member.name + (isLead ? " (you, lead)" : "") + (member.status === "invited" ? " · Invited" : "")}
                  description={`${member.email} · Current plan: ${planName(member.current_plan)}`}>
                  <div className="flex w-full gap-2 md:justify-end">
                    <PlanSelect
                      value={member.plan}
                      disabled={busy}
                      label={`Plan for ${member.name}`}
                      onChange={(plan) => void call("/api/teams/members", "PATCH", { user_id: member.user_id, plan })}
                    />
                    {!isLead && (
                      <button
                        type="button"
                        disabled={busy}
                        aria-label={member.status === "invited" ? `Cancel invite for ${member.name}` : `Remove ${member.name}`}
                        title={member.status === "invited" ? "Cancel invite" : "Remove from team"}
                        onClick={() => void call("/api/teams/members", "DELETE", { user_id: member.user_id })}
                        className={buttonClass + " text-danger"}>
                        <Trash2Icon size={14} aria-hidden />
                      </button>
                    )}
                  </div>
                </SettingsRow>
              );
            })}
          </SettingsPanel>

          {invoice && (
            <SettingsPanel
              title="Team invoice"
              description="One payment for every active member. You receive the invoice; each member gets their plan for 30 days.">
              <div className="px-4 py-4 md:px-6">
                <dl className="flex flex-col gap-2 text-sm">
                  <div className="flex justify-between gap-4 text-text-secondary">
                    <dt>{invoice.members} active member{invoice.members === 1 ? "" : "s"}</dt>
                    <dd className="tabular-nums">{money(invoice.subtotal)}</dd>
                  </div>
                  <div className="flex justify-between gap-4 text-text-secondary">
                    <dt>Team discount ({DISCOUNT_LABEL})</dt>
                    <dd className="tabular-nums">−{money(invoice.discount)}</dd>
                  </div>
                  <div className="flex justify-between gap-4 border-t border-border pt-2 font-medium text-text">
                    <dt>Total for 30 days</dt>
                    <dd className="tabular-nums">{money(invoice.total)}</dd>
                  </div>
                </dl>
                <div className="mt-4 flex justify-end">
                  <button
                    type="button"
                    disabled={busy || invoice.members === 0}
                    onClick={() => void pay()}
                    className={primaryButtonClass}>
                    <ReceiptTextIcon size={15} aria-hidden />
                    Pay {money(invoice.total)}
                  </button>
                </div>
              </div>
            </SettingsPanel>
          )}

          <SettingsPanel title="Delete team" description="Members keep any plan already paid until it expires.">
            <SettingsRow
              title="Delete this team"
              description="Removes every member and invite. This cannot be undone."
              danger>
              {confirmDelete ? (
                <div className="flex gap-2 md:justify-end">
                  <button type="button" onClick={() => setConfirmDelete(false)} className={buttonClass}>
                    Cancel
                  </button>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => void (async () => {
                      await call("/api/teams", "DELETE");
                      setConfirmDelete(false);
                    })()}
                    className={buttonClass + " border-danger text-danger"}>
                    Delete team
                  </button>
                </div>
              ) : (
                <button type="button" onClick={() => setConfirmDelete(true)} className={buttonClass + " text-danger"}>
                  <Trash2Icon size={14} aria-hidden />
                  Delete team
                </button>
              )}
            </SettingsRow>
          </SettingsPanel>
        </>
      )}
    </div>
  );
}
