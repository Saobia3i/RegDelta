import { useEffect, useMemo, useState } from "react";

export interface ChartPalette {
  font: string;
  text: string;
  muted: string;
  line: string;
  surface: string;
  accent: string;
  info: string;
  success: string;
  code: string;
}

function readChartPalette(): ChartPalette {
  const style = getComputedStyle(document.documentElement);
  const token = (name: string) => style.getPropertyValue(name).trim();
  return {
    font: token("--font-sans"),
    text: token("--text"),
    muted: token("--text-muted"),
    line: token("--border"),
    surface: token("--surface-2"),
    accent: token("--brand-red"),
    info: token("--info"),
    success: token("--status-found"),
    code: token("--actor-code"),
  };
}

/**
 * Reads chart colours from design.md tokens in `styles/tokens.css`.
 * Re-reads when the theme changes, so both themes stay on token values.
 * Intentionally has no hard-coded colour fallbacks.
 */
export function useChartPalette(): ChartPalette {
  const [version, refresh] = useState(0);

  useEffect(() => {
    const observer = new MutationObserver(() => refresh((value) => value + 1));
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });
    const media = matchMedia("(prefers-color-scheme: light)");
    const onMediaChange = () => refresh((value) => value + 1);
    media.addEventListener("change", onMediaChange);
    return () => {
      observer.disconnect();
      media.removeEventListener("change", onMediaChange);
    };
  }, []);

  return useMemo(readChartPalette, [version]);
}
