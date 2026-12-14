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

  it("explains when no cited quotes could be verified", () => {
    const copy = explainApiError(
      "The AI returned a draft, but none of its cited quotes could be verified. The draft was withheld."
    );
    expect(copy.title).toBe("Model output rejected");
    expect(copy.nextStep).toMatch(/retry|provider|model/i);
  });

  it("explains CSF parse/structure validation errors as document-read issues", () => {
    const copy = explainApiError(
      "Duplicate CSF 2.0 section IDs include PR.AA-01. No comparison was generated."
    );
    expect(copy.title).toBe("Document could not be read");
    expect(copy.nextStep).toMatch(/csf 2\.0|upload/i);
  });

  it("always returns a next step, even for an unknown error", () => {
    const copy = explainApiError("");
    expect(copy.title).toBe("Analysis did not complete");
    expect(copy.nextStep.length).toBeGreaterThan(0);
    expect(copy.detail).toBe("No error detail was returned.");
  });
});
