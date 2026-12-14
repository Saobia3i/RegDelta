import {
  useId,
  type InputHTMLAttributes,
  type ReactNode,
  type SelectHTMLAttributes,
  type TextareaHTMLAttributes,
} from "react";
import { AlertCircleIcon } from "./icons";

export interface FieldProps {
  label: string;
  htmlFor?: string;
  help?: string;
  error?: string | null;
  required?: boolean;
  children: ReactNode;
  className?: string;
}

export function Field({
  label,
  htmlFor,
  help,
  error,
  required,
  children,
  className = "",
}: FieldProps) {
  return (
    <div className={`rd-field-wrap ${className}`}>
      <label className="rd-field-label" htmlFor={htmlFor}>
        {label}
        {required && (
          <span className="rd-field-req" aria-hidden="true">
            *
          </span>
        )}
      </label>
      {children}
      {error ? (
        <div className="rd-field-error" role="alert">
          <AlertCircleIcon size={16} />
          <span>{error}</span>
        </div>
      ) : (
        help && <div className="rd-field-help">{help}</div>
      )}
    </div>
  );
}

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  invalid?: boolean;
}

export function Input({ invalid, className = "", ...rest }: InputProps) {
  return (
    <input
      className={`rd-input ${invalid ? "rd-input--invalid" : ""} ${className}`}
      aria-invalid={invalid || undefined}
      {...rest}
    />
  );
}

export interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  invalid?: boolean;
}

export function Select({ invalid, className = "", children, ...rest }: SelectProps) {
  return (
    <select
      className={`rd-select ${invalid ? "rd-input--invalid" : ""} ${className}`}
      aria-invalid={invalid || undefined}
      {...rest}
    >
      {children}
    </select>
  );
}

export interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  invalid?: boolean;
}

export function Textarea({ invalid, className = "", ...rest }: TextareaProps) {
  return (
    <textarea
      className={`rd-textarea ${invalid ? "rd-input--invalid" : ""} ${className}`}
      aria-invalid={invalid || undefined}
      {...rest}
    />
  );
}

export interface CheckboxProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "type"> {
  label: ReactNode;
}

export function Checkbox({ label, id, className = "", ...rest }: CheckboxProps) {
  const autoId = useId();
  const inputId = id ?? autoId;
  return (
    <label className={`rd-check ${className}`} htmlFor={inputId}>
      <input id={inputId} type="checkbox" className="rd-check__box" {...rest} />
      <span className="rd-check__label">{label}</span>
    </label>
  );
}

export interface SwitchProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: string;
  disabled?: boolean;
  id?: string;
  className?: string;
}

export function Switch({
  checked,
  onChange,
  label,
  disabled = false,
  id,
  className = "",
}: SwitchProps) {
  const autoId = useId();
  const switchId = id ?? autoId;
  return (
    <div className={`rd-switch-wrap ${className}`}>
      <button
        id={switchId}
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        disabled={disabled}
        className={`rd-switch ${checked ? "rd-switch--on" : ""}`}
        onClick={() => onChange(!checked)}
      >
        <span className="rd-switch__thumb" />
      </button>
      <label className="rd-switch__label" htmlFor={switchId}>
        {label}
      </label>
    </div>
  );
}
