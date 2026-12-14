import { describe, expect, it } from "vitest";
import { explainApiError } from "./errorCopy";

describe("analysis error explanations", () => {
  it("explains a rate limit and asks the user to wait or switch provider", () => {
    const copy = explainApiError("OpenRouter rate limit reached (HTTP 429)");
    expect(copy.title).toBe("Rate limit reached");
    expect(copy.nextStep).toMatch(/wait|different ready provider/i);
    expect(copy.detail).toContain("429");
  });

  it("explains an exhausted AI budget", () => {
    const copy = explainApiError("tenant daily AI budget exhausted");
    expect(copy.title).toBe("AI budget exhausted");
    expect(copy.nextStep).toMatch(/admin|reset/i);
  });

  it("explains a provider billing limit separately from the workspace budget", () => {
    const copy = explainApiError("OpenRouter returned 402 Payment Required");
    expect(copy.title).toBe("Provider billing limit reached");
    expect(copy.nextStep).toMatch(/credits|ready provider/i);
  });

  it("explains a provider outage and a rejected credential differently", () => {
    expect(explainApiError("OpenRouter is temporarily unavailable").title).toBe(
      "Provider unavailable"
    );
    expect(explainApiError("Provider 'anthropic' is not configured with API credentials.").title).toBe(
      "Provider credentials rejected"
    );
  });

  it("always returns a next step, even for an unknown error", () => {
    const copy = explainApiError("");
    expect(copy.title).toBe("Analysis did not complete");
    expect(copy.nextStep.length).toBeGreaterThan(0);
    expect(copy.detail).toBe("No error detail was returned.");
  });
});
