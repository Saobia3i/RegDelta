import type { ReactNode } from "react";
import { Button } from "./Button";
import { ChevronLeftIcon, ChevronRightIcon } from "./icons";

export interface FilterBarProps {
  children: ReactNode;
  summary?: ReactNode;
  className?: string;
  ariaLabel?: string;
}

export function FilterBar({
  children,
  summary,
  className = "",
  ariaLabel = "Filter controls",
}: FilterBarProps) {
  return (
    <div className={`rd-filterbar ${className}`} role="search" aria-label={ariaLabel}>
      <div className="rd-filterbar__controls">{children}</div>
      {summary && <div className="rd-filterbar__summary">{summary}</div>}
    </div>
  );
}

export interface PaginationProps {
  page: number;
  pageSize: number;
  total: number;
  onPageChange: (nextPage: number) => void;
  className?: string;
}

export function Pagination({
  page,
  pageSize,
  total,
  onPageChange,
  className = "",
}: PaginationProps) {
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const start = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const end = Math.min(total, page * pageSize);

  return (
    <nav className={`rd-pagination ${className}`} aria-label="Pagination">
      <span className="rd-pagination__info">
        Showing {start}–{end} of {total}
      </span>
      <div className="rd-pagination__actions">
        <Button
          size="sm"
          variant="secondary"
          disabled={page <= 1}
          icon={<ChevronLeftIcon size={16} />}
          onClick={() => onPageChange(page - 1)}
        >
          Previous
        </Button>
        <span className="rd-pagination__page">
          Page {page} of {totalPages}
        </span>
        <Button
          size="sm"
          variant="secondary"
          disabled={page >= totalPages}
          icon={<ChevronRightIcon size={16} />}
          onClick={() => onPageChange(page + 1)}
        >
          Next
        </Button>
      </div>
    </nav>
  );
}
