import type { HTMLAttributes, ReactNode } from "react";

export interface CardProps extends Omit<HTMLAttributes<HTMLElement>, "title"> {
  title?: ReactNode;
  actions?: ReactNode;
  footer?: ReactNode;
  nested?: boolean;
  clickable?: boolean;
  compact?: boolean;
}

export function Card({
  title,
  actions,
  footer,
  nested = false,
  clickable = false,
  compact = false,
  className = "",
  children,
  ...rest
}: CardProps) {
  const cls = [
    "rd-card",
    nested ? "rd-card--nested" : "",
    clickable ? "rd-card--clickable" : "",
    compact ? "rd-card--compact" : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <section className={cls} {...rest}>
      {(title || actions) && (
        <header className="rd-card__header">
          {title && <h3 className="rd-card__title">{title}</h3>}
          {actions && <div className="rd-card__actions">{actions}</div>}
        </header>
      )}
      <div className="rd-card__body">{children}</div>
      {footer && <footer className="rd-card__footer">{footer}</footer>}
    </section>
  );
}

export interface StatTileProps {
  label: string;
  value: ReactNode;
  helper?: ReactNode;
  className?: string;
}

export function StatTile({ label, value, helper, className = "" }: StatTileProps) {
  return (
    <div className={`rd-stat-tile ${className}`}>
      <div className="rd-stat-tile__label">{label}</div>
      <div className="rd-stat-tile__value">{value}</div>
      {helper && <div className="rd-stat-tile__helper">{helper}</div>}
    </div>
  );
}

export interface PageHeaderProps {
  title: string;
  kicker?: string;
  subtitle?: string;
  actions?: ReactNode;
  className?: string;
}

export function PageHeader({ title, kicker, subtitle, actions, className = "" }: PageHeaderProps) {
  return (
    <header className={`rd-page-header ${className}`}>
      <div className="rd-page-header__left">
        {kicker && <div className="rd-page-header__kicker">{kicker}</div>}
        <h1 className="rd-page-header__title">{title}</h1>
        {subtitle && <p className="rd-page-header__sub">{subtitle}</p>}
      </div>
      {actions && <div className="rd-page-header__actions">{actions}</div>}
    </header>
  );
}
