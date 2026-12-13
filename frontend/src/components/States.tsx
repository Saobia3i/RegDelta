import type { ReactNode } from "react";
import { Button } from "./Button";
import {
  AlertTriangleIcon,
  FileTextIcon,
  InfoIcon,
  RefreshIcon,
  XCircleIcon,
} from "./icons";

export interface SkeletonProps {
  lines?: number;
  height?: number;
  className?: string;
}

export function Skeleton({ lines = 3, height = 16, className = "" }: SkeletonProps) {
  return (
    <div className={`rd-skeleton-group ${className}`} aria-hidden="true">
      {Array.from({ length: lines }).map((_, idx) => (
        <div
          key={idx}
          className="rd-skeleton"
          style={{
            height,
            width: idx === lines - 1 && lines > 1 ? "68%" : "100%",
          }}
        />
      ))}
    </div>
  );
}

export interface EmptyStateProps {
  message: string;
  actionLabel?: string;
  onAction?: () => void;
  icon?: ReactNode;
  className?: string;
}

export function EmptyState({
  message,
  actionLabel,
  onAction,
  icon,
  className = "",
}: EmptyStateProps) {
  return (
    <div className={`rd-empty-state ${className}`}>
      <span className="rd-empty-state__icon">{icon ?? <FileTextIcon size={32} />}</span>
      <p className="rd-empty-state__msg">{message}</p>
      {actionLabel && onAction && (
        <Button variant="secondary" size="sm" onClick={onAction}>
          {actionLabel}
        </Button>
      )}
    </div>
  );
}

export interface ErrorStateProps {
  title?: string;
  message: string;
  onRetry?: () => void;
  className?: string;
}

export function ErrorState({
  title = "Unable to load data",
  message,
  onRetry,
  className = "",
}: ErrorStateProps) {
  return (
    <div className={`rd-error-state ${className}`} role="alert">
      <XCircleIcon size={24} className="rd-error-state__icon" />
      <div className="rd-error-state__content">
        <strong className="rd-error-state__title">{title}</strong>
        <p className="rd-error-state__msg">{message}</p>
      </div>
      {onRetry && (
        <Button
          variant="secondary"
          size="sm"
          icon={<RefreshIcon size={16} />}
          onClick={onRetry}
        >
          Retry
        </Button>
      )}
    </div>
  );
}

export type BannerTone = "info" | "warning" | "unsupported";

export interface BannerProps {
  tone?: BannerTone;
  title?: string;
  children: ReactNode;
  action?: ReactNode;
  className?: string;
}

export function Banner({
  tone = "info",
  title,
  children,
  action,
  className = "",
}: BannerProps) {
  const icon =
    tone === "info" ? (
      <InfoIcon size={16} />
    ) : (
      <AlertTriangleIcon size={16} />
    );

  return (
    <div
      className={`rd-banner rd-banner--${tone} ${className}`}
      role={tone === "warning" ? "alert" : "status"}
    >
      <span className="rd-banner__icon">{icon}</span>
      <div className="rd-banner__body">
        {title && <strong className="rd-banner__title">{title}</strong>}
        <div className="rd-banner__text">{children}</div>
      </div>
      {action && <div className="rd-banner__action">{action}</div>}
    </div>
  );
}
