"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { SettingsDialog } from "@/components/settings-dialog";
import { SpecCard } from "@/components/spec-card";
import { fallbackSpec } from "@/lib/fallbackSpec";
import presets from "@/lib/presets.json";
import type { ByokConfig, GeneratedSpec } from "@/lib/types";

const MIN_LOADING_MS = 350;

function delay(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export default function Home() {
  const [idea, setIdea] = useState("");
  const [loading, setLoading] = useState(false);
  const [spec, setSpec] = useState<GeneratedSpec | null>(null);
  const [byok, setByok] = useState<ByokConfig | null>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);

  useEffect(() => {
    const raw = window.localStorage.getItem("byok");
    if (!raw) return;
    try {
      const parsed = JSON.parse(raw) as ByokConfig;
      if (parsed?.provider && parsed?.apiKey) setByok(parsed);
    } catch {
      // ignore malformed stored config
    }
  }, []);

  async function handleGenerate() {
    const trimmed = idea.trim();
    if (!trimmed || loading) return;

    setLoading(true);
    try {
      const [response] = await Promise.all([
        fetch("/api/generate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            idea: trimmed,
            provider: byok?.provider,
            apiKey: byok?.apiKey,
            model: byok?.model,
          }),
        }),
        delay(MIN_LOADING_MS),
      ]);

      if (!response.ok) throw new Error("generate request failed");
      const data = await response.json();
      setSpec(data.spec ?? fallbackSpec);
    } catch {
      setSpec(fallbackSpec);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="mx-auto flex min-h-screen max-w-2xl flex-col gap-8 px-4 py-10 sm:px-6 sm:py-14">
      <header className="flex items-start justify-between gap-4">
        <div className="flex flex-col gap-1.5">
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            IdeaForge
          </h1>
          <p className="text-sm text-muted-foreground sm:text-base">
            Turn a plain-English product idea into a structured MVP spec:
            pitch, features, screens, and stack.
          </p>
        </div>
        <Button
          type="button"
          variant="outline"
          size="sm"
          data-testid="settings-button"
          onClick={() => setSettingsOpen(true)}
          aria-label="AI provider settings"
        >
          Settings
        </Button>
      </header>

      <section className="flex flex-col gap-3">
        <div className="flex flex-wrap gap-2">
          {presets.map((preset, index) => (
            <button
              key={preset.label}
              type="button"
              data-testid={`preset-button-${index}`}
              onClick={() => setIdea(preset.prompt)}
              className="rounded-full border border-border px-3 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
              {preset.label}
            </button>
          ))}
        </div>

        <Textarea
          data-testid="idea-input"
          rows={4}
          placeholder="Describe your product idea in a sentence or two..."
          value={idea}
          onChange={(event) => setIdea(event.target.value)}
        />

        {!byok && (
          <p
            data-testid="ai-hint"
            className="text-xs text-muted-foreground"
          >
            Choose a provider and paste your API key in Settings to enable
            live AI. Showing sample specs until then.
          </p>
        )}

        <Button
          type="button"
          data-testid="generate-button"
          disabled={!idea.trim() || loading}
          onClick={handleGenerate}
          className="self-start"
        >
          {loading ? "Generating..." : "Generate Spec"}
        </Button>
      </section>

      {spec && <SpecCard spec={spec} />}

      <SettingsDialog
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        onSaved={setByok}
      />
    </main>
  );
}
