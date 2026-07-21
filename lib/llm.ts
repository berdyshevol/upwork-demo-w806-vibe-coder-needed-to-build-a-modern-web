import { generateObject } from "ai";
import { createAnthropic } from "@ai-sdk/anthropic";
import { createOpenAI } from "@ai-sdk/openai";
import { createGoogleGenerativeAI } from "@ai-sdk/google";
import { z } from "zod";
import { fallbackSpec } from "./fallbackSpec";
import type { GeneratedSpec, Provider } from "./types";

const specSchema = z.object({
  pitch: z.string().describe("A single-sentence pitch for the product idea."),
  features: z
    .array(z.string())
    .min(3)
    .max(5)
    .describe("3-5 core MVP features."),
  screens: z
    .array(z.string())
    .min(2)
    .max(6)
    .describe("Suggested screens/routes for the MVP."),
  stack: z
    .array(z.string())
    .min(2)
    .max(6)
    .describe("Recommended tech stack for shipping this fast."),
});

function buildPrompt(idea: string) {
  return `You are an MVP spec generator. Given a plain-English product idea, respond with a concise, buildable MVP spec.

Idea: "${idea}"

Return a one-line pitch, 3-5 core features, a short list of suggested screens, and a recommended tech stack for shipping this as a fast MVP.`;
}

function mockGenerate(idea: string): Omit<GeneratedSpec, "source"> {
  return {
    pitch: `${idea} — a focused MVP that proves the core loop in a single sprint.`,
    features: [
      "Single primary action that delivers the core value in one click",
      "Lightweight onboarding with zero required fields to start",
      "One shareable output (link, export, or summary) per session",
      "Usage-based empty and error states instead of blank screens",
    ],
    screens: ["Home / primary action", "Result view", "Settings"],
    stack: [
      "Next.js (App Router) + TypeScript",
      "Tailwind CSS",
      "Vercel AI SDK (BYOK)",
    ],
  };
}

function resolveModel(provider: Exclude<Provider, "mock">, apiKey: string, model: string) {
  switch (provider) {
    case "anthropic":
      return createAnthropic({ apiKey })(model);
    case "openai":
      return createOpenAI({ apiKey })(model);
    case "google":
      return createGoogleGenerativeAI({ apiKey })(model);
  }
}

export interface GenerateSpecInput {
  idea: string;
  provider?: string;
  apiKey?: string;
  model?: string;
}

export async function generateSpec({
  idea,
  provider,
  apiKey,
  model,
}: GenerateSpecInput): Promise<GeneratedSpec> {
  if (provider === "mock") {
    return { ...mockGenerate(idea), source: "ai" };
  }

  if (!provider || !apiKey || !model) {
    return fallbackSpec;
  }

  try {
    const languageModel = resolveModel(
      provider as Exclude<Provider, "mock">,
      apiKey,
      model,
    );
    const { object } = await generateObject({
      model: languageModel,
      schema: specSchema,
      prompt: buildPrompt(idea),
    });
    return { ...object, source: "ai" };
  } catch {
    return fallbackSpec;
  }
}
