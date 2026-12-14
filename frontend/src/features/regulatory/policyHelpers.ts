/**
 * Count the human-authored sections in a policy markdown document. Numbered
 * items are used when present (many workspace policies use a numbered body);
 * otherwise level-2+ headings are counted.
 */
export function countPolicySections(markdown: string): number {
  if (!markdown.trim()) return 0;
  const lines = markdown.split(/\r?\n/);
  const numbered = lines.filter((line) => /^\s*\d+[.)]\s+\S/.test(line)).length;
  if (numbered > 0) return numbered;
  return lines.filter((line) => /^#{2,6}\s+\S/.test(line)).length;
}

export function formatPolicyCount(count: number): string {
  if (count <= 0) return "Section count not reported";
  return `${count} section${count === 1 ? "" : "s"} detected`;
}
