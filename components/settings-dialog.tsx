"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import {
  ByokConfig,
  PROVIDER_LABELS,
  PROVIDER_MODELS,
  Provider,
} from "@/lib/types";

const EDITABLE_PROVIDERS = Object.keys(PROVIDER_MODELS) as Array<
  Exclude<Provider, "mock">
>;

interface SettingsDialogProps {
  open: boolean;
  onClose: () => void;
  onSaved: (config: ByokConfig | null) => void;
}

export function SettingsDialog({ open, onClose, onSaved }: SettingsDialogProps) {
  const [provider, setProvider] = useState<(typeof EDITABLE_PROVIDERS)[number]>(
    "anthropic",
  );
  const [apiKey, setApiKey] = useState("");
  const [model, setModel] = useState(PROVIDER_MODELS.anthropic[0]);

  useEffect(() => {
    if (!open) return;
    const raw = window.localStorage.getItem("byok");
    if (!raw) return;
    try {
      const parsed = JSON.parse(raw) as ByokConfig;
      if (EDITABLE_PROVIDERS.includes(parsed.provider as never)) {
        setProvider(parsed.provider as (typeof EDITABLE_PROVIDERS)[number]);
        setApiKey(parsed.apiKey ?? "");
        setModel(parsed.model ?? PROVIDER_MODELS[parsed.provider as never][0]);
      }
    } catch {
      // ignore malformed stored config
    }
  }, [open]);

  if (!open) return null;

  function handleProviderChange(next: (typeof EDITABLE_PROVIDERS)[number]) {
    setProvider(next);
    setModel(PROVIDER_MODELS[next][0]);
  }

  function handleSave() {
    const config: ByokConfig = { provider, apiKey, model };
    window.localStorage.setItem("byok", JSON.stringify(config));
    onSaved(config);
    onClose();
  }

  function handleClear() {
    window.localStorage.removeItem("byok");
    setApiKey("");
    onSaved(null);
    onClose();
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      onClick={onClose}
    >
      <div
        data-testid="settings-dialog"
        className="w-full max-w-md rounded-lg border border-border bg-card p-6 text-card-foreground shadow-lg"
        onClick={(event) => event.stopPropagation()}
      >
        <h2 className="text-lg font-semibold">AI provider settings</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Bring your own API key. It&apos;s stored only in this browser&apos;s
          localStorage and sent only to your chosen provider &mdash; never to
          our server or anyone else.
        </p>

        <div className="mt-5 flex flex-col gap-4">
          <label className="flex flex-col gap-1.5 text-sm font-medium">
            Provider
            <Select
              data-testid="provider-select"
              value={provider}
              onChange={(event) =>
                handleProviderChange(
                  event.target.value as (typeof EDITABLE_PROVIDERS)[number],
                )
              }
            >
              {EDITABLE_PROVIDERS.map((value) => (
                <option key={value} value={value}>
                  {PROVIDER_LABELS[value]}
                </option>
              ))}
            </Select>
          </label>

          <label className="flex flex-col gap-1.5 text-sm font-medium">
            {PROVIDER_LABELS[provider]} API key
            <Input
              data-testid="api-key-input"
              type="password"
              autoComplete="off"
              placeholder="Paste your API key"
              value={apiKey}
              onChange={(event) => setApiKey(event.target.value)}
            />
          </label>

          <label className="flex flex-col gap-1.5 text-sm font-medium">
            Model
            <Select
              data-testid="model-select"
              value={model}
              onChange={(event) => setModel(event.target.value)}
            >
              {PROVIDER_MODELS[provider].map((value, index) => (
                <option key={value} value={value}>
                  {value}
                  {index === 0 ? " (default)" : ""}
                </option>
              ))}
            </Select>
          </label>
        </div>

        <div className="mt-6 flex justify-between gap-3">
          <Button
            type="button"
            variant="outline"
            data-testid="settings-clear"
            onClick={handleClear}
          >
            Clear
          </Button>
          <div className="flex gap-3">
            <Button type="button" variant="ghost" onClick={onClose}>
              Cancel
            </Button>
            <Button
              type="button"
              data-testid="settings-save"
              disabled={!apiKey.trim()}
              onClick={handleSave}
            >
              Save
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
