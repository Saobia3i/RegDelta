import { describe, expect, it } from "vitest";
import { countPolicySections, formatPolicyCount } from "./policyHelpers";

describe("policy section counting", () => {
  it("counts level-2 headings in a heading-style policy", () => {
    const markdown = [
      "# SAMPLE Client Policy",
      "",
      "## 1. Access Control",
      "MFA is required.",
      "",
      "## 2. Incident Response",
      "Incidents are triaged within 24 hours.",
    ].join("\n");
    expect(countPolicySections(markdown)).toBe(2);
  });

  it("prefers numbered sections when a policy uses a numbered body", () => {
    const markdown = [
      "# AI Policy",
      "",
      "1. **Purpose.** Manage AI risk.",
      "2. **Accountability.** An owner is named.",
      "3. **Data.** Provenance is documented.",
    ].join("\n");
    expect(countPolicySections(markdown)).toBe(3);
  });

  it("handles CRLF, empty text, and the count label", () => {
    expect(countPolicySections("## One\r\n## Two\r\n")).toBe(2);
    expect(countPolicySections("   ")).toBe(0);
    expect(formatPolicyCount(1)).toBe("1 section detected");
    expect(formatPolicyCount(0)).toBe("Section count not reported");
  });
});
