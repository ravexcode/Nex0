"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { PlusIcon, Trash2Icon } from "lucide-react";

import ProviderLogo from "@/components/ai/provider-logo";
import CreatorForm from "@/components/forms/creator-form";
import { SettingsPanel, SettingsRow } from "@/components/settings/settings-shell";
import SnackBar from "@/components/ui/snackbar";
import { validateProvider } from "@/modules/ai.provider.module";
import { getUser, updateAiProviders } from "@/modules/user.module";
import type { UserData } from "@/types/user.types";
import { providers, providersArray } from "@/utils/getURL";

const PROVIDER_DISPLAY_NAMES = providersArray.map(
  (key) => providers[key as keyof typeof providers].name,
);

const KEY_BY_DISPLAY: Record<string, string> = {};
providersArray.forEach((key) => {
  KEY_BY_DISPLAY[providers[key as keyof typeof providers].name] = key;
});

const NEEDS_CUSTOM_URL = new Set(["ollama", "other"]);
const NEEDS_API_KEY = new Set(
  providersArray.filter((key) => !NEEDS_CUSTOM_URL.has(key)),
);
// OpenAI-compatible servers may or may not need a key: the field shows, optional.
const OPTIONAL_API_KEY = new Set(["other"]);

const URL_PLACEHOLDER: Record<string, string> = {
  ollama: "http://localhost:11434",
  other: "https://api.example.com/v1",
};

const fieldClass =
  "w-full rounded-md border border-border bg-surface-hover px-3 py-2.5 text-base text-text placeholder:text-text-tertiary hover:border-border-hover md:text-sm";

export default function AiProvidersSettings({
  user,
  onUserChange,
}: {
  user: UserData;
  onUserChange: (user: UserData) => void;
}) {
  const router = useRouter();
  const snackbarRef = useRef(null);
  const [showModal, setShowModal] = useState(false);
  const [selectedDisplayName, setSelectedDisplayName] = useState(
    PROVIDER_DISPLAY_NAMES[0],
  );
  const [apiKey, setApiKey] = useState("");
  const [customUrl, setCustomUrl] = useState("");
  const [isConnecting, setIsConnecting] = useState(false);

  const selectedKey = KEY_BY_DISPLAY[selectedDisplayName] ?? "";
  const requiresApiKey = NEEDS_API_KEY.has(selectedKey);
  const requiresCustomUrl = NEEDS_CUSTOM_URL.has(selectedKey);
  const showApiKey = requiresApiKey || OPTIONAL_API_KEY.has(selectedKey);
  const canSubmit =
    !isConnecting &&
    selectedKey !== "" &&
    (!requiresApiKey || apiKey.trim().length > 0) &&
    (!requiresCustomUrl || customUrl.trim().length > 0);
  const disabledMessage = requiresApiKey
    ? "API key required"
    : requiresCustomUrl
      ? "Custom URL required"
      : undefined;

  const openModal = () => {
    setSelectedDisplayName(PROVIDER_DISPLAY_NAMES[0]);
    setApiKey("");
    setCustomUrl("");
    setShowModal(true);
  };

  const handleConnect = async (event: React.SubmitEvent) => {
    event.preventDefault();
    if (!canSubmit) return;

    setIsConnecting(true);
    const result = await validateProvider(
      selectedKey,
      showApiKey ? apiKey.trim() : "",
      requiresCustomUrl ? customUrl.trim() : undefined,
      snackbarRef,
    );

    if (!result.success || !result.models) {
      setIsConnecting(false);
      return;
    }

    const newProvider = {
      name: selectedKey,
      api_key: showApiKey ? apiKey.trim() : "",
      models: result.models,
      ...(requiresCustomUrl && customUrl ? { url: customUrl.trim() } : {}),
    };
    const updated = [
      ...(user.ai ?? []).filter((provider) => provider.name !== selectedKey),
      newProvider,
    ];

    setShowModal(false);
    const saved = await updateAiProviders(router, updated, snackbarRef);
    if (saved) {
      const refreshed = await getUser(router);
      if (refreshed) onUserChange(refreshed);
    }
    setIsConnecting(false);
  };

  const handleDelete = async (providerName: string) => {
    const updated = (user.ai ?? []).filter(
      (provider) => provider.name !== providerName,
    );
    const saved = await updateAiProviders(router, updated, snackbarRef);
    if (saved) {
      const refreshed = await getUser(router);
      if (refreshed) onUserChange(refreshed);
    }
  };

  const connected = user.ai ?? [];

  return (
    <>
      <SnackBar ref={snackbarRef} />
      <SettingsPanel
        title="AI providers"
        description="Connect a provider and save its key or local URL. Chat uses the models that provider returns.">
        <SettingsRow
          title="Connect a provider"
          description="The same providers as before. Keys and URLs stay on this account.">
          <button
            type="button"
            onClick={openModal}
            className="inline-flex min-h-10 items-center gap-1.5 rounded-md border border-border px-3 text-sm text-text hover:bg-surface-hover">
            <PlusIcon size={16} aria-hidden />
            Connect
          </button>
        </SettingsRow>

        {connected.length === 0 ? (
          <div className="px-4 py-4 md:px-6">
            <p className="text-sm text-text-secondary">
              No providers connected. Chat can still use the built-in models when the plan allows it.
            </p>
          </div>
        ) : (
          connected.map((provider) => {
            const displayName =
              providers[provider.name as keyof typeof providers]?.name ??
              provider.name;
            const endpoint =
              provider.name in providers
                ? providers[provider.name as keyof typeof providers].url
                : provider.url || "Custom URL";

            return (
              <SettingsRow
                key={provider.name}
                icon={<ProviderLogo providerKey={provider.name} name={displayName} size={20} />}
                title={displayName}
                description={`${endpoint || "Custom URL"} · ${provider.models.length} model${provider.models.length === 1 ? "" : "s"}`}>
                <div className="flex w-full flex-col items-stretch gap-2 md:items-end">
                  <div className="flex flex-wrap gap-1 md:justify-end">
                    {provider.models.map((model) => (
                      <span
                        key={model + provider.name}
                        className="rounded-sm bg-surface-hover px-2 py-0.5 text-xs text-text">
                        {model}
                      </span>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={() => void handleDelete(provider.name)}
                    className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-md border border-border px-3 text-sm text-danger hover:bg-surface-hover">
                    <Trash2Icon size={14} aria-hidden />
                    Disconnect
                  </button>
                </div>
              </SettingsRow>
            );
          })
        )}
      </SettingsPanel>

      {showModal && (
        <div
          className="fixed inset-0 z-20 flex items-center justify-center bg-background/70 p-6 backdrop-blur"
          onClick={() => setShowModal(false)}>
          <div onClick={(event) => event.stopPropagation()}>
            <CreatorForm
              title="Connect a new provider"
              widthClass="max-w-lg"
              action={handleConnect}
              hideAction={() => setShowModal(false)}
              actionIsDisabled={!canSubmit}
              confirmMessage={isConnecting ? "Connecting..." : "Connect"}
              disabledMessage={disabledMessage}>
              <p className="mb-5 w-full text-sm text-text-secondary">
                Chat uses the models this provider returns. Keys are stored encrypted on your account.
              </p>

              <fieldset className="mb-4 flex w-full flex-col gap-1.5">
                <legend className="mb-1.5 text-sm text-text-secondary">
                  Provider <span className="text-red-600">*</span>
                </legend>
                <div className="grid max-h-64 grid-cols-2 gap-1.5 overflow-y-auto overscroll-contain sm:grid-cols-3">
                  {PROVIDER_DISPLAY_NAMES.map((name) => {
                    const key = KEY_BY_DISPLAY[name];
                    const checked = name === selectedDisplayName;
                    return (
                      <label
                        key={name}
                        title={name}
                        className={
                          "flex min-h-11 cursor-pointer items-center gap-2 rounded-md border px-2.5 py-2 text-sm transition-colors duration-150 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-focus " +
                          (checked
                            ? "border-main bg-surface-active text-text"
                            : "border-border text-text-secondary hover:border-border-hover hover:bg-surface-hover hover:text-text")
                        }>
                        <input
                          type="radio"
                          name="provider"
                          value={name}
                          checked={checked}
                          onChange={() => setSelectedDisplayName(name)}
                          className="sr-only"
                        />
                        <ProviderLogo providerKey={key} name={name} size={18} />
                        <span className="min-w-0 truncate">{name}</span>
                      </label>
                    );
                  })}
                </div>
              </fieldset>

              {requiresCustomUrl && (
                <div className="mb-4 flex w-full flex-col gap-1.5">
                  <label htmlFor="provider-url" className="text-sm text-text-secondary">
                    {selectedKey === "other" ? "Base URL" : "Server URL"} <span className="text-red-600">*</span>
                  </label>
                  <input
                    id="provider-url"
                    type="url"
                    required
                    value={customUrl}
                    onChange={(event) => setCustomUrl(event.target.value)}
                    placeholder={URL_PLACEHOLDER[selectedKey] ?? "https://"}
                    autoComplete="off"
                    spellCheck={false}
                    className={fieldClass}
                  />
                  {selectedKey === "other" && (
                    <p className="text-xs text-text-tertiary">
                      The URL before <code>/chat/completions</code>, usually ending in <code>/v1</code>.
                    </p>
                  )}
                </div>
              )}

              {showApiKey && (
                <div className="mb-5 flex w-full flex-col gap-1.5">
                  <label htmlFor="provider-key" className="text-sm text-text-secondary">
                    API key{" "}
                    {requiresApiKey
                      ? <span className="text-red-600">*</span>
                      : <span className="text-text-tertiary">(optional)</span>}
                  </label>
                  <input
                    id="provider-key"
                    type="password"
                    required={requiresApiKey}
                    value={apiKey}
                    onChange={(event) => setApiKey(event.target.value)}
                    placeholder="sk-..."
                    autoComplete="off"
                    spellCheck={false}
                    className={fieldClass + " font-mono"}
                  />
                  {!requiresApiKey && (
                    <p className="text-xs text-text-tertiary">
                      Sent as <code>Authorization: Bearer</code>. Leave empty if your server has no auth.
                    </p>
                  )}
                </div>
              )}
            </CreatorForm>
          </div>
        </div>
      )}
    </>
  );
}
