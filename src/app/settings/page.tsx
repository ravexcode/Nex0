"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import {
  IconBug,
  IconLogout,
  IconMail,
  IconPencil,
  IconSparkles,
  IconTrash,
  IconUserCog,
  IconZoomMoney,
} from "@tabler/icons-react";

import SideBar from "@/components/dashboard/sidebar";
import ActionButton from "@/components/settings/action-button";
import LoadingDashboard from "@/components/screens/loading-screen";
import SnackBar, { showSnackbar } from "@/components/ui/snackbar";
import { UserData } from "@/types/user.types";
import { getSessionStr, logOut } from "@/services/session.service";
import { getUser } from "@/modules/user.module";
import { apiFetch } from "@/utils/http";

type PaymentRow = { plan?: string; paid_at?: string };

export default function ConfigurationPage() {
  const router = useRouter();
  const [user, setUserData] = useState<UserData>();
  const [usernameOpen, setUsernameOpen] = useState(false);
  const [username, setUsername] = useState("");
  const [savingName, setSavingName] = useState(false);
  const [paymentsOpen, setPaymentsOpen] = useState(false);
  const [payments, setPayments] = useState<PaymentRow[]>([]);
  const [deleteOpen, setDeleteOpen] = useState(false);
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
    setUsernameOpen(false);
    showSnackbar("Display name saved.", "valid", snackbar);
  }

  async function openPayments() {
    const token = getSessionStr();
    if (!token) return;
    const response = await apiFetch("/api/users/me", { method: "GET", token });
    setPayments(Array.isArray(response.data.payments) ? response.data.payments : []);
    setPaymentsOpen(true);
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

  if (!user) return <LoadingDashboard />;

  return (
    <div className="app-shell relative h-dvh overflow-hidden">
      <SnackBar ref={snackbar} />
      <SideBar user={user} />
      <main id="content" className="relative z-3 flex h-[calc(100dvh-3.5rem)] w-full flex-col items-center justify-start gap-2 overflow-auto px-4 pb-10 pt-2 md:h-dvh">
        <section className="z-2 mt-8 flex w-full max-w-4xl flex-col items-center gap-4">
          <article className="flex h-max w-full flex-col items-center rounded-xl border border-border bg-surface p-5 text-text">
            <div className="relative mb-4 aspect-square w-32 rounded-full bg-surface p-3">
              {user.avatar_url ? (
                <Image
                  src={user.avatar_url}
                  alt={`${user.name} profile picture`}
                  width={500}
                  height={500}
                  className="block aspect-square w-26 rounded-full object-cover"
                  preload
                  loading="eager"
                />
              ) : (
                <div className="flex aspect-square w-26 items-center justify-center rounded-full bg-surface-active text-6xl font-bold text-text">
                  {user.name.slice(0, 1)}
                </div>
              )}
              <label className="absolute left-1/2 top-1/2 z-2 flex aspect-square w-26 -translate-x-1/2 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-background/70 opacity-0 duration-150 hover:opacity-100 focus-within:opacity-100">
                <span className="sr-only">Upload profile picture</span>
                <IconPencil size={32} stroke={1.5} aria-hidden />
                <input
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
                      showSnackbar(response.data?.message ?? "Profile pictures need a Pro or Enterprise plan.", "warn", snackbar);
                    }
                  }}
                />
              </label>
            </div>
            <h1 className="text-2xl font-medium tracking-tight">{user.name}</h1>
            <p className="text-sm text-text-secondary">{user.email}</p>
          </article>

          <h2 className="w-full pt-4 text-sm font-medium text-text-secondary">Account settings</h2>
          <ActionButton title="Change username" action={() => setUsernameOpen(true)}>
            <IconUserCog />
          </ActionButton>
          {usernameOpen && (
            <form
              className="flex w-full flex-col gap-3 rounded-lg border border-border bg-surface p-4"
              onSubmit={(event) => {
                event.preventDefault();
                void saveUsername();
              }}>
              <label className="text-sm text-text" htmlFor="display-name">Display name</label>
              <input
                id="display-name"
                name="display-name"
                autoComplete="nickname"
                value={username}
                onChange={(event) => setUsername(event.target.value)}
                className="min-h-11 rounded-md border border-border bg-surface-hover px-3 text-text"
              />
              <div className="flex gap-2">
                <button type="submit" disabled={savingName} className="min-h-10 rounded-md bg-stone-100 px-4 text-sm font-medium text-background disabled:opacity-60">
                  {savingName ? "Saving…" : "Save username"}
                </button>
                <button type="button" className="min-h-10 rounded-md border border-border px-4 text-sm" onClick={() => setUsernameOpen(false)}>
                  Cancel
                </button>
              </div>
            </form>
          )}
          <ActionButton title="Log out" action={() => logOut(router)}>
            <IconLogout />
          </ActionButton>

          <h2 className="w-full pt-4 text-sm font-medium text-text-secondary">Support</h2>
          <ActionButton title="Report a bug" action={() => router.push("/support/bugs")}>
            <IconBug />
          </ActionButton>
          <ActionButton title="Make a suggestion" action={() => router.push("/support/suggestions")}>
            <IconSparkles />
          </ActionButton>
          <ActionButton title="Contact us" action={() => { window.location.href = "mailto:contact@ravexcode.com"; }}>
            <IconMail />
          </ActionButton>
          <ActionButton title="View my subscription payments" action={() => { void openPayments(); }}>
            <IconZoomMoney />
          </ActionButton>
          {paymentsOpen && (
            <div className="w-full rounded-lg border border-border bg-surface p-4">
              <h3 className="text-sm font-medium text-text">Payments</h3>
              {payments.length === 0 ? (
                <p className="mt-2 text-sm text-text-secondary">No payments are recorded for this account.</p>
              ) : (
                <ul className="mt-3 flex flex-col gap-2">
                  {payments.map((payment, index) => (
                    <li key={`${payment.plan}-${payment.paid_at}-${index}`} className="flex justify-between gap-4 text-sm text-text-secondary">
                      <span className="text-text">{payment.plan ?? "Plan"}</span>
                      <time dateTime={payment.paid_at}>{payment.paid_at ? new Date(payment.paid_at).toLocaleDateString() : "Date unavailable"}</time>
                    </li>
                  ))}
                </ul>
              )}
              <Link href="/pricing" className="mt-3 inline-flex text-sm text-text underline underline-offset-2">View plans</Link>
            </div>
          )}

          <h2 className="w-full pt-4 text-sm font-medium text-danger">Danger zone</h2>
          <ActionButton title="Delete account" action={() => setDeleteOpen(true)} isDangerous>
            <IconTrash />
          </ActionButton>
          {deleteOpen && (
            <form
              className="flex w-full flex-col gap-3 rounded-lg border border-danger/40 bg-surface p-4"
              onSubmit={(event) => {
                event.preventDefault();
                void deleteAccount();
              }}>
              <p className="text-sm text-text-secondary">This deletes the account and removes it from projects. Type {user.email} to confirm.</p>
              <label className="text-sm text-text" htmlFor="delete-confirm">Account email</label>
              <input
                id="delete-confirm"
                value={deleteConfirm}
                onChange={(event) => setDeleteConfirm(event.target.value)}
                autoComplete="off"
                spellCheck={false}
                className="min-h-11 rounded-md border border-border bg-surface-hover px-3 text-text"
              />
              <div className="flex gap-2">
                <button type="submit" disabled={deleting || deleteConfirm !== user.email} className="min-h-10 rounded-md bg-danger px-4 text-sm font-medium text-white disabled:opacity-50">
                  {deleting ? "Deleting…" : "Delete account"}
                </button>
                <button type="button" className="min-h-10 rounded-md border border-border px-4 text-sm" onClick={() => setDeleteOpen(false)}>
                  Cancel
                </button>
              </div>
            </form>
          )}
        </section>
      </main>
    </div>
  );
}
