import { NextRequest, NextResponse } from "next/server";
import { generateSpec } from "@/lib/llm";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => null);
  const idea = typeof body?.idea === "string" ? body.idea.trim() : "";

  if (!idea) {
    return NextResponse.json({ error: "idea is required" }, { status: 400 });
  }

  const spec = await generateSpec({
    idea,
    provider: typeof body?.provider === "string" ? body.provider : undefined,
    apiKey: typeof body?.apiKey === "string" ? body.apiKey : undefined,
    model: typeof body?.model === "string" ? body.model : undefined,
  });

  return NextResponse.json({ spec });
}
