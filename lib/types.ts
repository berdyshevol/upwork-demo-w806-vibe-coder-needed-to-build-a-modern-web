export type SpecSource = "ai" | "sample";

export interface GeneratedSpec {
  pitch: string;
  features: string[];
  screens: string[];
  stack: string[];
  source: SpecSource;
}

export type Provider = "anthropic" | "openai" | "google" | "mock";

export interface ByokConfig {
  provider: Provider;
  apiKey: string;
  model: string;
}

export const PROVIDER_MODELS: Record<Exclude<Provider, "mock">, string[]> = {
  anthropic: ["claude-haiku-4-5", "claude-sonnet-4-6", "claude-opus-4-7"],
  openai: ["gpt-4o-mini", "gpt-4o", "o1-mini"],
  google: ["gemini-2.0-flash", "gemini-2.5-pro"],
};

export const PROVIDER_LABELS: Record<Exclude<Provider, "mock">, string> = {
  anthropic: "Anthropic",
  openai: "OpenAI",
  google: "Google",
};
