import type { ButtonHTMLAttributes, ReactNode } from "react";

export type ButtonVariant = "primary" | "secondary" | "ghost" | "danger";
export type ButtonSize = "sm" | "md" | "lg";

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  icon?: ReactNode;
}

export function Button({
  variant = "secondary",
  size = "md",
  loading = false,
  icon,
  disabled,
  className = "",
  children,
  type = "button",
  ...rest
}: ButtonProps) {
  const cls = [
    "rd-btn",
    `rd-btn--${variant}`,
    `rd-btn--${size}`,
    loading ? "rd-btn--loading" : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <button
      type={type}
      className={cls}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...rest}
    >
      {loading ? (
        <span className="rd-spinner rd-spinner--sm" aria-hidden="true" />
      ) : (
        icon && <span className="rd-btn__icon">{icon}</span>
      )}
      <span className="rd-btn__label">{children}</span>
    </button>
  );
}

export interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  "aria-label": string;
  variant?: ButtonVariant;
  size?: ButtonSize;
  icon: ReactNode;
}

export function IconButton({
  variant = "ghost",
  size = "md",
  icon,
  className = "",
  type = "button",
  ...rest
}: IconButtonProps) {
  const cls = ["rd-icon-btn", `rd-btn--${variant}`, `rd-icon-btn--${size}`, className]
    .filter(Boolean)
    .join(" ");

  return (
    <button type={type} className={cls} {...rest}>
      {icon}
    </button>
  );
}
