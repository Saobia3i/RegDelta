import { Banner } from "../../../components";
import type { ProviderChoice, ProvidersPayload } from "../types";
import { ProviderModelPicker } from "./ProviderModelPicker";

interface CompareOptionsProps {
  resolveUnclear: boolean;
  onResolveUnclear: (value: boolean) => void;
  provider: ProviderChoice;
  onProviderChange: (provider: string) => void;
  onModelChange: (model: string) => void;
  catalog: ProvidersPayload | null;
  catalogError: string | null;
}

export function CompareOptions({
  resolveUnclear,
  onResolveUnclear,
  provider,
  onProviderChange,
  onModelChange,
  catalog,
  catalogError,
}: CompareOptionsProps) {
  return (
    <section className="rd-compare-options" aria-label="Comparison options">
      <label className="rd-compare-options__toggle">
        <input
          type="checkbox"
          checked={resolveUnclear}
          onChange={(event) => onResolveUnclear(event.target.checked)}
        />
        <span>
          <b>Let the AI label unclear pairs</b>
          <small>
            Only borderline <code className="mono">unclear</code> pairs go to the model; every other
            row stays code-classified.
          </small>
        </span>
      </label>

      {catalogError && (
        <Banner tone="warning" title="Provider catalog unavailable">
          {catalogError} Auto selection still works because the server chooses an available provider.
        </Banner>
      )}

      <ProviderModelPicker
        idPrefix="compare"
        provider={provider}
        onProviderChange={onProviderChange}
        onModelChange={onModelChange}
        catalog={catalog}
        disabled={!resolveUnclear}
        autoHelp={
          resolveUnclear
            ? "Only unclear pairs are sent to this provider."
            : "Turn on AI labeling to choose a provider and model."
        }
      />
    </section>
  );
}
