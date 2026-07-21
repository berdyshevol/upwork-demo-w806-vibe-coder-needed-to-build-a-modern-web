"use client";

import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { specToMarkdown } from "@/lib/markdown";
import type { GeneratedSpec } from "@/lib/types";

function Section({ title, items, testId }: { title: string; items: string[]; testId: string }) {
  return (
    <div className="flex flex-col gap-2">
      <h4 className="text-sm font-semibold text-muted-foreground">{title}</h4>
      <ul className="flex flex-col gap-1.5">
        {items.map((item) => (
          <li
            key={item}
            data-testid={testId}
            className="flex gap-2 text-sm leading-snug"
          >
            <span aria-hidden className="text-muted-foreground">
              &bull;
            </span>
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function SpecCard({ spec }: { spec: GeneratedSpec }) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    const markdown = specToMarkdown(spec);
    await navigator.clipboard.writeText(markdown);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <Card data-testid="spec-card">
      <CardHeader className="sm:flex-row sm:items-start sm:justify-between sm:gap-3">
        <div className="flex flex-col gap-2">
          <Badge
            data-testid="spec-badge"
            variant={spec.source === "ai" ? "ai" : "sample"}
          >
            {spec.source === "ai" ? "Live AI" : "Sample"}
          </Badge>
          <CardTitle data-testid="spec-pitch">{spec.pitch}</CardTitle>
        </div>
        <Button
          type="button"
          variant="outline"
          size="sm"
          data-testid="copy-button"
          onClick={handleCopy}
        >
          {copied ? "Copied!" : "Copy"}
        </Button>
      </CardHeader>
      <CardContent>
        <Section title="Core features" items={spec.features} testId="spec-feature-item" />
        <Section title="Suggested screens" items={spec.screens} testId="spec-screen-item" />
        <Section title="Recommended stack" items={spec.stack} testId="spec-stack-item" />
      </CardContent>
    </Card>
  );
}
