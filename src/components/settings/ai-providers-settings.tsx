"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { IconPlus, IconTrash } from "@tabler/icons-react";

import CreatorForm from "@/components/forms/creator-form";
import CreatorInput from "@/components/forms/creator-inputs";
import OptionsInput from "@/components/forms/options-input";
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
      apiKey,
      requiresCustomUrl ? customUrl : undefined,
      snackbarRef,
    );

    if (!result.success || !result.models) {
      setIsConnecting(false);
      return;
    }

    const newProvider = {
      name: selectedKey,
      api_key: apiKey,
      models: result.models,
      ...(requiresCustomUrl && customUrl ? { url: customUrl } : {}),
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
            <IconPlus size={16} aria-hidden />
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
                    <IconTrash size={14} aria-hidden />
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
              action={handleConnect}
              hideAction={() => setShowModal(false)}
              actionIsDisabled={!canSubmit}
              confirmMessage={isConnecting ? "Connecting..." : "Connect"}
              disabledMessage={disabledMessage}>
              <OptionsInput
                label="Provider"
                value={selectedDisplayName}
                onChange={setSelectedDisplayName}
                options={PROVIDER_DISPLAY_NAMES}
                isRequired
              />
              {requiresApiKey && (
                <CreatorInput
                  label="API Key"
                  value={apiKey}
                  onChange={(event) => setApiKey(event.target.value)}
                  placeholder="sk-..."
                  required
                />
              )}
              {requiresCustomUrl && (
                <CreatorInput
                  label="Custom URL"
                  value={customUrl}
                  onChange={(event) => setCustomUrl(event.target.value)}
                  placeholder="http://localhost:11434"
                  type="url"
                  required
                />
              )}
            </CreatorForm>
          </div>
        </div>
      )}
    </>
  );
}
