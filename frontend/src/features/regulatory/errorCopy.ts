export interface ApiErrorCopy {
  title: string;
  meaning: string;
  nextStep: string;
  detail: string;
}

/**
 * Turn backend/provider error text into an explanation with a next step. The
 * API client keeps only the message, so this matches on the documented
 * provider and endpoint messages rather than on a status code.
 */
export function explainApiError(message: string): ApiErrorCopy {
  const detail = message.trim() || "No error detail was returned.";
  const text = detail.toLowerCase();

  if (/rate limit|too many requests|\b429\b/.test(text)) {
    return {
      title: "Rate limit reached",
      meaning: "The AI provider asked RegDelta to slow down, so no summary was created.",
      nextStep:
        "Wait about a minute and press Retry, or choose a different ready provider in the Client policy tab.",
      detail,
    };
  }

  if (/billing|credit limit|out of credit|\b402\b/.test(text)) {
    return {
      title: "Provider billing limit reached",
      meaning: "The AI provider rejected this run because its account has no credits or reached its billing limit.",
      nextStep:
        "Add credits to the provider account, or choose another ready provider in the Client policy tab. No summary was created.",
      detail,
    };
  }

  if (/budget|exhaust|per-job|per job/.test(text)) {
    return {
      title: "AI budget exhausted",
      meaning: "This run would exceed the workspace's AI budget, so the request was stopped before any draft was created.",
      nextStep:
        "Ask a workspace admin to raise the daily or per-job AI budget, or wait for the daily budget to reset. Comparison results and findings are unchanged.",
      detail,
    };
  }

  if (/credential|api key|api-key|\b401\b|\b403\b|not configured/.test(text)) {
    return {
      title: "Provider credentials rejected",
      meaning: "The selected provider rejected its API key or model access, so no summary was created.",
      nextStep:
        "Choose another ready provider in the Client policy tab, or ask an admin to fix the provider key and model access.",
      detail,
    };
  }

  if (
    /temporarily unavailable|timed out|timeout|unavailable|did not return|returned an invalid|empty structured|non-json|service is|\b503\b|\b504\b/.test(
      text
    )
  ) {
    return {
      title: "Provider unavailable",
      meaning: "The AI provider failed, timed out, or returned an unusable response. No summary was saved.",
      nextStep:
        "Press Retry. If it fails again, switch to another ready provider or model in the Client policy tab.",
      detail,
    };
  }

  if (
    /selectable text|ocr|supported uploads|text-based|duplicate csf|subcategories could be extracted|did not yield the complete expected csf|only .*csf|\b413\b|\b415\b|\b422\b|characters/.test(
      text
    )
  ) {
    return {
      title: "Document could not be read",
      meaning:
        "The uploaded file could not be parsed as a supported, complete regulatory document, or it exceeded the extraction limit.",
      nextStep:
        "Upload a text-based PDF, TXT, or Markdown file with the expected CSF 2.0 sections and try again. Scanned-image OCR is not enabled.",
      detail,
    };
  }

  if (
    /none of its cited quotes could be verified|did not match|schema|invalid output|could not be safely interpreted|\b502\b/.test(
      text
    )
  ) {
    return {
      title: "Model output rejected",
      meaning:
        "The model response failed RegDelta's schema or exact-quote checks, or none of its citations could be verified, so it was discarded instead of showing an unverified draft.",
      nextStep:
        "Press Retry. If it repeats, switch provider or model in the Client policy tab, or shorten the uploaded document.",
      detail,
    };
  }

  return {
    title: "Analysis did not complete",
    meaning: "The request ended with an error, so there is no summary to show.",
    nextStep:
      "Press Retry. If it repeats, switch provider or model in the Client policy tab and check the backend logs for this request.",
    detail,
  };
}
