import { useEffect, useState } from "react";
import { Banner, Button, Dialog, Field, Input, Select } from "../../../components";
import { validateWatchSourceInput } from "../helpers";
import type { NewWatchSource } from "../hooks/useWatchSources";
import type { WatchSourceType } from "../types";

interface AddWatchSourceDialogProps {
  open: boolean;
  busy: boolean;
  onClose: () => void;
  onAdd: (input: NewWatchSource) => Promise<{ ok: boolean; error: string | null }>;
}

export function AddWatchSourceDialog({
  open,
  busy,
  onClose,
  onAdd,
}: AddWatchSourceDialogProps) {
  const [name, setName] = useState("");
  const [sourceType, setSourceType] = useState<WatchSourceType>("url");
  const [uri, setUri] = useState("");
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setName("");
    setSourceType("url");
    setUri("");
    setFormError(null);
  }, [open]);

  async function submit() {
    const validation = validateWatchSourceInput({ name, sourceType, sourceUri: uri });
    if (validation) {
      setFormError(validation);
      return;
    }
    setFormError(null);
    const result = await onAdd({ name, sourceType, sourceUri: uri });
    if (result.ok) {
      onClose();
    } else {
      setFormError(result.error);
    }
  }

  return (
    <Dialog
      open={open}
      title="Add watch source"
      onClose={onClose}
      footer={
        <div style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}>
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button variant="primary" loading={busy} onClick={() => void submit()}>
            Register source
          </Button>
        </div>
      }
    >
      <div style={{ display: "grid", gap: "var(--space-3)" }}>
        {formError && (
          <Banner tone="warning" title="Source not registered">
            {formError}
          </Banner>
        )}
        <Field label="Source name" htmlFor="watch-source-name" required>
          <Input
            id="watch-source-name"
            value={name}
            maxLength={200}
            onChange={(event) => setName(event.target.value)}
            placeholder="e.g. Bangladesh Bank ICT Circular"
          />
        </Field>
        <Field
          label="Source type"
          htmlFor="watch-source-type"
          required
          help="Bundled sources ship with RegDelta; folder sources are read from the configured watch directory."
        >
          <Select
            id="watch-source-type"
            value={sourceType}
            onChange={(event) => {
              setSourceType(event.target.value as WatchSourceType);
              setFormError(null);
            }}
          >
            <option value="url">Public URL</option>
            <option value="folder">Watched folder</option>
            <option value="bundled">Bundled</option>
          </Select>
        </Field>
        <Field
          label="Source URI"
          htmlFor="watch-source-uri"
          required={sourceType !== "bundled"}
          help={
            sourceType === "url"
              ? "Public http(s) URLs only. The backend resolves the host and blocks localhost, private, link-local, and internal addresses."
              : sourceType === "folder"
                ? "The path must resolve inside the configured RegDelta watch directory; parent traversal is rejected."
                : "No URI is required for a bundled source."
          }
        >
          <Input
            id="watch-source-uri"
            value={uri}
            maxLength={500}
            disabled={sourceType === "bundled"}
            onChange={(event) => {
              setUri(event.target.value);
              setFormError(null);
            }}
            placeholder={
              sourceType === "url"
                ? "https://example.org/regulation.pdf"
                : sourceType === "folder"
                  ? "relative/path/inside/watch-dir"
                  : "Provided by RegDelta"
            }
          />
        </Field>
      </div>
    </Dialog>
  );
}
