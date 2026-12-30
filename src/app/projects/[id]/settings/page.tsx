"use client";

import { useParams, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import SnackBar, { showSnackbar } from "@/components/ui/snackbar";
import { SettingsSkeleton } from "@/components/screens/skeletons";
import { usePublishSidebar } from "@/components/layouts/app-frame";
import SlackSettings from "@/components/project/slack-settings";
import {
  SettingsActions,
  SettingsPanel,
  SettingsRow,
  SettingsShell,
  settingsControlClass,
} from "@/components/settings/settings-shell";
import {
  loadSettingsPage,
  addTag,
  removeTag,
  applySettings,
  deleteTeam,
  leaveTeam,
  STATUS_OPTIONS,
  WARN_TEXTS,
} from "@/client/projects/settings";
import { IMAGE_URL_ERROR, isImageUrl } from "@/utils/image-url";
import type { UserData } from "@/types/user.types";
import type Team from "@/types/team.types";

const SECTIONS = [
  { id: "general", label: "General" },
  { id: "privacy", label: "Privacy" },
  { id: "slack", label: "Slack" },
  { id: "danger", label: "Danger zone" },
];

function generalDirty(team: Team, saved: Team) {
  return (
    team.name !== saved.name ||
    team.description !== saved.description ||
    team.status !== saved.status ||
    (team.image_url ?? "").trim() !== (saved.image_url ?? "") ||
    JSON.stringify(team.tags ?? []) !== JSON.stringify(saved.tags ?? [])
  );
}

export default function SettingsPage() {
  const router = useRouter();
  const params = useParams();
  const [user, setUser] = useState<UserData>();
  const [team, setTeam] = useState<Team>();
  usePublishSidebar(user, team);
  const [saved, setSaved] = useState<Team>();
  const [section, setSection] = useState("general");
  const [isLoading, setIsLoading] = useState(false);
  const [currentTag, setCurrentTag] = useState("");
  const [warnText, setWarnText] = useState<0 | 1>(0);
  const [confirmationText, setConfirmationText] = useState("");
  const snackbar = useRef(null);
  const warnCard = useRef(null);

  useEffect(() => {
    async function fetchData() {
      const data = await loadSettingsPage(Number(params.id), router, snackbar);
      if (!data) return router.push("/dashboard");
      setUser(data.user);
      setTeam(data.team);
      setSaved(data.team);
    }
    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleDeleteTeam = async () => {
    setIsLoading(true);
    await deleteTeam(router, snackbar, Number(params.id));
    router.push("/projects");
  };

  const handleLeave = async () => {
    if (!user) return;
    setIsLoading(true);
    await leaveTeam(router, snackbar, Number(params.id), user.id);
    router.push("/projects");
  };

  function setWarnOpen(open: boolean) {
    const element = warnCard.current as HTMLElement | null;
    if (!element) return;
    element.classList.toggle("hidden", !open);
    element.classList.toggle("flex", open);
  }

  function addCurrentTag() {
    if (!team || currentTag.trim().length < 1) return;
    setTeam(addTag(team, currentTag.trim()));
    setCurrentTag("");
  }

  const canManage = Boolean(
    user && team && ["admin", "owner"].includes(team.integrants.find((member) => member.id === user.id)?.type ?? ""),
  );

  return user && team && saved ? (
    <>
      <SnackBar ref={snackbar} />
      <main id="content" className="relative z-3 h-[calc(100dvh-3.5rem)] w-full overflow-auto md:h-dvh">
        <div
          className="fixed inset-0 z-10 hidden items-center justify-center bg-background/70 p-6"
          ref={warnCard}
          onClick={() => setWarnOpen(false)}>
          <section
            className="flex w-full max-w-md flex-col gap-4 rounded-xl border border-border bg-surface p-5"
            onClick={(event) => {
              event.stopPropagation();
              event.nativeEvent.stopPropagation();
            }}>
            <p className="text-lg font-medium text-text">Confirm</p>
            <p className="text-sm text-text-secondary">{WARN_TEXTS[warnText]}</p>
            {warnText === 1 && (
              <div className="flex w-full flex-col gap-1">
                <label htmlFor="delete-team-confirm" className="text-sm text-text">
                  Type &quot;{team.name.toLowerCase()}&quot; to confirm
                </label>
                <input
                  id="delete-team-confirm"
                  type="text"
                  value={confirmationText}
                  onChange={(event) => setConfirmationText(event.target.value)}
                  className={settingsControlClass}
                />
                <p className="text-sm text-danger">This action is not reversible.</p>
              </div>
            )}
            <div className="flex justify-end gap-2">
              <button
                type="button"
                className="min-h-10 rounded-md border border-border px-4 text-sm"
                onClick={() => setWarnOpen(false)}>
                Cancel
              </button>
              <button
                type="button"
                disabled={isLoading || (warnText === 1 && confirmationText !== team.name.toLowerCase())}
                className="min-h-10 rounded-md bg-danger px-4 text-sm font-medium text-white disabled:opacity-50"
                onClick={async () => {
                  if (warnText === 1) return handleDeleteTeam();
                  return handleLeave();
                }}>
                {warnText === 1 ? "Delete project" : "Leave project"}
              </button>
            </div>
          </section>
        </div>

        <SettingsShell
          title="Project settings"
          description={team.name}
          sections={SECTIONS}
          active={section}
          onSelect={setSection}>
          {section === "general" && (
            <form
              onSubmit={async (event) => {
                event.preventDefault();
                if (!team.name.trim()) {
                  showSnackbar("Enter a project name.", "warn", snackbar);
                  return;
                }
                const next = { ...team, image_url: team.image_url?.trim() || null };
                if (next.image_url && !isImageUrl(next.image_url)) {
                  showSnackbar(IMAGE_URL_ERROR, "warn", snackbar);
                  return;
                }
                setIsLoading(true);
                const ok = await applySettings(router, snackbar, next, saved);
                if (ok) setSaved(next);
                setIsLoading(false);
              }}>
              <SettingsPanel title="General" description="Name, description, image, status, and tags for this project.">
                <SettingsRow title="Project name" description="Shown in the dashboard and the project sidebar." htmlFor="project-name">
                  <input
                    id="project-name"
                    value={team.name}
                    onChange={(event) => setTeam({ ...team, name: event.target.value })}
                    className={settingsControlClass}
                  />
                </SettingsRow>
                <SettingsRow title="Description" description="A short summary of what this project is for." htmlFor="project-description">
                  <textarea
                    id="project-description"
                    value={team.description}
                    onChange={(event) => setTeam({ ...team, description: event.target.value })}
                    className={`${settingsControlClass} min-h-24 py-2`}
                  />
                </SettingsRow>
                <SettingsRow title="Image URL (optional)" description="A link that starts with https://. Shown on the project card." htmlFor="project-image">
                  <input
                    id="project-image"
                    inputMode="url"
                    autoComplete="off"
                    spellCheck={false}
                    value={team.image_url ?? ""}
                    onChange={(event) => setTeam({ ...team, image_url: event.target.value })}
                    className={settingsControlClass}
                    placeholder="https://example.com/image.png"
                  />
                </SettingsRow>
                <SettingsRow title="Status" description="Where the project stands right now." htmlFor="project-status">
                  <select
                    id="project-status"
                    value={team.status}
                    onChange={(event) => setTeam({ ...team, status: event.target.value as Team["status"] })}
                    className={settingsControlClass}>
                    {STATUS_OPTIONS.map((option) => (
                      <option key={option.value} value={option.value}>{option.label}</option>
                    ))}
                  </select>
                </SettingsRow>
                <SettingsRow title="Tags" description="Press space or Enter to add a tag. Select a tag to remove it." htmlFor="project-tag">
                  <input
                    id="project-tag"
                    value={currentTag}
                    onChange={(event) => setCurrentTag(event.target.value)}
                    onKeyDown={(event) => {
                      if (event.key !== " " && event.key !== "Enter") return;
                      if (currentTag.trim().length < 1) return;
                      event.preventDefault();
                      addCurrentTag();
                    }}
                    className={settingsControlClass}
                    placeholder="NextJS"
                  />
                  <div className="flex w-full flex-wrap justify-end gap-2">
                    {(team.tags ?? []).map((tag, index) => (
                      <button
                        key={`${tag}-${index}`}
                        type="button"
                        onClick={() => setTeam(removeTag(team, index))}
                        className="rounded-full border border-border px-3 py-1 text-sm text-text hover:border-danger">
                        {tag}
                      </button>
                    ))}
                  </div>
                </SettingsRow>
                <SettingsActions
                  dirty={generalDirty(team, saved)}
                  saving={isLoading}
                  onCancel={() => {
                    setTeam({
                      ...team,
                      name: saved.name,
                      description: saved.description,
                      image_url: saved.image_url,
                      status: saved.status,
                      tags: saved.tags,
                    });
                    setCurrentTag("");
                  }}
                />
              </SettingsPanel>
            </form>
          )}

          {section === "privacy" && (
            <SettingsPanel title="Privacy" description="Control whether this project appears on member profiles.">
              <SettingsRow
                title="Private project"
                description="Private projects stay off public profiles and do not accept new members. Plus and higher.">
                <p className="w-full text-sm text-text md:text-right">{team.is_private ? "This project is private." : "This project is visible."}</p>
                <button
                  type="button"
                  className="min-h-10 rounded-md border border-border px-3 text-sm text-text hover:bg-surface-hover"
                  onClick={async () => {
                    const token = (await import("@/services/session.service")).getSessionStr();
                    if (!token) return;
                    const { setProjectPrivacyRequest } = await import("@/client/features");
                    const response = await setProjectPrivacyRequest(token, Number(params.id), !team.is_private);
                    if (response.status >= 400) {
                      showSnackbar(response.data?.message ?? "Privacy could not be updated.", "warn", snackbar);
                      return;
                    }
                    setTeam({ ...team, is_private: !team.is_private });
                    setSaved({ ...saved, is_private: !team.is_private });
                  }}>
                  {team.is_private ? "Make project visible" : "Make project private"}
                </button>
              </SettingsRow>
            </SettingsPanel>
          )}

          {section === "slack" && (
            <SettingsPanel title="Slack" description="Pro and higher. Connect a channel and send a project update.">
              <div className="px-4 py-4 md:px-6">
                <SlackSettings projectId={Number(params.id)} />
              </div>
            </SettingsPanel>
          )}

          {section === "danger" && (
            <SettingsPanel title="Danger zone" description="Leaving or deleting a project needs a confirmation.">
              <SettingsRow title="Leave project" description="Remove yourself from this project. You will need a new invite to return." danger>
                <button
                  type="button"
                  className="min-h-10 rounded-md border border-danger/40 px-3 text-sm text-danger hover:bg-surface-hover"
                  onClick={() => {
                    setConfirmationText("");
                    setWarnText(0);
                    setWarnOpen(true);
                  }}>
                  Leave project
                </button>
              </SettingsRow>
              {canManage && (
                <SettingsRow title="Delete project" description="Deletes the project for every member. This cannot be undone." danger>
                  <button
                    type="button"
                    className="min-h-10 rounded-md bg-danger px-3 text-sm font-medium text-white"
                    onClick={() => {
                      setConfirmationText("");
                      setWarnText(1);
                      setWarnOpen(true);
                    }}>
                    Delete project
                  </button>
                </SettingsRow>
              )}
            </SettingsPanel>
          )}
        </SettingsShell>
      </main>
    </>
  ) : (
    <SettingsSkeleton sidebar="project" />
  );
}
