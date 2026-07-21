import type { GeneratedSpec } from "./types";

export function specToMarkdown(spec: GeneratedSpec): string {
  const section = (title: string, items: string[]) =>
    `## ${title}\n${items.map((item) => `- ${item}`).join("\n")}`;

  return [
    `# ${spec.pitch}`,
    section("Features", spec.features),
    section("Screens", spec.screens),
    section("Tech Stack", spec.stack),
  ].join("\n\n");
}
