import type { GeneratedSpec } from "./types";

export const fallbackSpec: GeneratedSpec = {
  pitch:
    "A personal finance dashboard that pulls in your accounts and turns raw transactions into a plain-English monthly story.",
  features: [
    "One-screen overview of balances across every linked account",
    "Auto-categorized transactions with manual override",
    "Monthly spend trend chart with a plain-English summary",
    "Budget envelopes with over/under alerts",
    "Recurring-subscription detector with a cancel reminder",
  ],
  screens: [
    "Dashboard (balances + monthly story)",
    "Transactions (search, filter, categorize)",
    "Budgets (envelopes + progress bars)",
    "Settings (linked accounts, alerts)",
  ],
  stack: [
    "Next.js (App Router) + TypeScript",
    "Tailwind CSS + shadcn/ui",
    "Postgres via a managed provider",
    "Plaid (or similar) for account linking",
  ],
  source: "sample",
};
