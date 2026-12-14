import { Field, Input, Select } from "../../../components";
import type { ProviderChoice, ProvidersPayload } from "../types";

function unavailableReason(local: boolean): string {
  return local ? "no local Ollama models detected" : "API key is not configured";
}

interface ProviderModelPickerProps {
  provider: ProviderChoice;
  onProviderChange: (provider: string) => void;
  onModelChange: (model: string) => void;
  catalog: ProvidersPayload | null;
  disabled?: boolean;
  autoHelp?: string;
  idPrefix?: string;
}

/**
 * Shared provider/model pickers. Both the Compare and Client policy tabs bind
 * to the same provider state, so a choice made in one tab applies to the other.
 */
export function ProviderModelPicker({
  provider,
  onProviderChange,
  onModelChange,
  catalog,
  disabled = false,
  autoHelp,
  idPrefix = "provider",
}: ProviderModelPickerProps) {
  const selected = catalog?.providers.find((item) => item.provider === provider.provider);
  const unavailable = catalog?.providers.filter((item) => !item.available) ?? [];
  const isAuto = provider.provider === "auto";
  const canListModels = !disabled && !isAuto && !!selected && selected.models.length > 0;

  return (
    <div className="rd-provider-picker">
      <Field label="AI provider" htmlFor={`${idPrefix}-provider`} help={autoHelp}>
        <Select
          id={`${idPrefix}-provider`}
          value={provider.provider}
          disabled={disabled}
          onChange={(event) => onProviderChange(event.target.value)}
        >
          <option value="auto">Auto (server picks an available provider)</option>
          {catalog?.providers.map((item) => (
            <option
              key={item.provider}
              value={item.provider}
              disabled={!item.available}
              title={item.available ? undefined : unavailableReason(item.local)}
            >
              {item.label}
              {item.available ? "" : ` — unavailable: ${unavailableReason(item.local)}`}
            </option>
          ))}
        </Select>
      </Field>

      <Field
        label="Model"
        htmlFor={`${idPrefix}-model`}
        help={
          isAuto || disabled
            ? "The server selects the model when Auto is used or the provider controls are disabled."
            : undefined
        }
      >
        {canListModels && selected ? (
          <Select
            id={`${idPrefix}-model`}
            value={provider.model}
            onChange={(event) => onModelChange(event.target.value)}
          >
            <option value="">Default ({selected.default_model})</option>
            {selected.models.map((model) => (
              <option key={model} value={model}>
                {model}
              </option>
            ))}
          </Select>
        ) : (
          <Input
            id={`${idPrefix}-model`}
            value={provider.model}
            disabled={disabled || isAuto}
            placeholder={isAuto ? "Auto-selected model" : "Enter a model identifier"}
            onChange={(event) => onModelChange(event.target.value)}
          />
        )}
      </Field>

      {unavailable.length > 0 && (
        <small className="muted">
          Unavailable:{" "}
          {unavailable
            .map((item) => `${item.label} (${unavailableReason(item.local)})`)
            .join("; ")}
          .
        </small>
      )}
    </div>
  );
}
