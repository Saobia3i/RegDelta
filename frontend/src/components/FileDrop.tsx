import { useId, useRef, useState, type DragEvent, type KeyboardEvent } from "react";
import { AlertCircleIcon, FileTextIcon, UploadIcon } from "./icons";

export interface FileDropProps {
  label: string;
  accept?: string[];
  maxBytes?: number;
  file?: File | null;
  progress?: number | null;
  disabled?: boolean;
  helperText?: string;
  onFile: (file: File) => void;
  className?: string;
}

export function FileDrop({
  label,
  accept = [".pdf", ".txt", ".md"],
  maxBytes = 12 * 1024 * 1024,
  file = null,
  progress = null,
  disabled = false,
  helperText,
  onFile,
  className = "",
}: FileDropProps) {
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function validateAndEmit(candidate: File | undefined) {
    if (!candidate || disabled) return;
    const ext = `.${candidate.name.split(".").pop()?.toLowerCase() ?? ""}`;
    if (accept.length > 0 && !accept.some((a) => a.toLowerCase() === ext || a === candidate.type)) {
      setError(`Unsupported file type. Allowed: ${accept.join(", ")}`);
      return;
    }
    if (candidate.size > maxBytes) {
      const mb = (maxBytes / (1024 * 1024)).toFixed(0);
      setError(`File exceeds ${mb} MB limit.`);
      return;
    }
    setError(null);
    onFile(candidate);
  }

  function handleDrop(e: DragEvent<HTMLDivElement>) {
    e.preventDefault();
    setDragging(false);
    validateAndEmit(e.dataTransfer.files?.[0]);
  }

  function handleKeyDown(e: KeyboardEvent<HTMLDivElement>) {
    if (disabled) return;
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      inputRef.current?.click();
    }
  }

  return (
    <div className={`rd-filedrop-wrap ${className}`}>
      <label className="rd-field-label" htmlFor={inputId}>
        {label}
      </label>
      <div
        role="button"
        tabIndex={disabled ? -1 : 0}
        aria-disabled={disabled || undefined}
        aria-label={label}
        className={`rd-filedrop ${dragging ? "rd-filedrop--over" : ""} ${disabled ? "rd-filedrop--disabled" : ""}`}
        onClick={() => !disabled && inputRef.current?.click()}
        onKeyDown={handleKeyDown}
        onDragOver={(e) => {
          e.preventDefault();
          if (!disabled) setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
      >
        <input
          id={inputId}
          ref={inputRef}
          type="file"
          accept={accept.join(",")}
          disabled={disabled}
          tabIndex={-1}
          className="rd-sr-only"
          onChange={(e) => validateAndEmit(e.currentTarget.files?.[0])}
        />
        <span className="rd-filedrop__icon">
          {file ? <FileTextIcon size={24} /> : <UploadIcon size={24} />}
        </span>
        <strong className="rd-filedrop__title">
          {file ? file.name : "Choose a file or drag and drop"}
        </strong>
        <span className="rd-filedrop__meta">
          {file
            ? `${(file.size / 1024).toFixed(1)} KB`
            : helperText || `${accept.join(", ")} · up to ${(maxBytes / (1024 * 1024)).toFixed(0)} MB`}
        </span>
      </div>

      {progress !== null && progress >= 0 && (
        <div className="rd-progress" role="progressbar" aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100}>
          <div className="rd-progress__fill" style={{ width: `${Math.min(100, Math.max(0, progress))}%` }} />
        </div>
      )}

      {error && (
        <div className="rd-field-error" role="alert">
          <AlertCircleIcon size={16} />
          <span>{error}</span>
        </div>
      )}
    </div>
  );
}
