import { useState, type ReactNode } from "react";
import { Button, IconButton } from "./Button";
import {
  BarChartIcon,
  CheckCircleIcon,
  CheckIcon,
  CopyIcon,
  HelpCircleIcon,
  TableIcon,
} from "./icons";

export interface QuoteBlockProps {
  quote: string | null | undefined;
  documentName: string;
  version?: string | null;
  sectionId?: string | null;
  page?: number | string | null;
  verified: boolean;
  lang?: string;
  className?: string;
}

export function QuoteBlock({
  quote,
  documentName,
  version,
  sectionId,
  page,
  verified,
  lang,
  className = "",
}: QuoteBlockProps) {
  const locationParts = [
    documentName,
    version || null,
    sectionId || null,
    page !== undefined && page !== null ? `p. ${page}` : null,
  ].filter(Boolean);

  return (
    <div className={`rd-quote-block ${className}`}>
      {verified && quote ? (
        <blockquote className="rd-quote-block__text" lang={lang}>
          “{quote}”
        </blockquote>
      ) : (
        <p className="rd-quote-block__dropped">
          Source quote dropped by code verifier — Needs human review.
        </p>
      )}
      <div className="rd-quote-block__footer">
        <span className="rd-quote-block__loc">{locationParts.join(" · ")}</span>
        <span
          className={`rd-quote-block__verdict ${
            verified && quote ? "rd-quote-block__verdict--ok" : "rd-quote-block__verdict--dropped"
          }`}
        >
          {verified && quote ? (
            <>
              <CheckCircleIcon size={16} />
              <span>Found word for word</span>
            </>
          ) : (
            <>
              <HelpCircleIcon size={16} />
              <span>Dropped · Needs human review</span>
            </>
          )}
        </span>
      </div>
    </div>
  );
}

export interface WordDiffItem {
  op: "equal" | "insert" | "delete" | "replace" | string;
  old_text?: string;
  new_text?: string;
}

export function WordDiff({ items, className = "" }: { items: WordDiffItem[]; className?: string }) {
  if (!items.length) {
    return <span className={`muted ${className}`}>No wording changes.</span>;
  }
  return (
    <span className={`rd-worddiff ${className}`}>
      {items.map((d, idx) => {
        if (d.op === "equal") {
          return (
            <span key={idx} className="rd-worddiff__eq">
              {d.new_text || d.old_text}{" "}
            </span>
          );
        }
        if (d.op === "delete") {
          return (
            <del key={idx} className="rd-worddiff__del">
              {d.old_text}{" "}
            </del>
          );
        }
        if (d.op === "insert") {
          return (
            <ins key={idx} className="rd-worddiff__ins">
              {d.new_text}{" "}
            </ins>
          );
        }
        return (
          <span key={idx} className="rd-worddiff__rep">
            {d.old_text && <del className="rd-worddiff__del">{d.old_text}</del>}{" "}
            {d.new_text && <ins className="rd-worddiff__ins">{d.new_text}</ins>}{" "}
          </span>
        );
      })}
    </span>
  );
}

export interface CodeTextProps {
  value: string;
  label?: string;
  truncate?: number;
  className?: string;
}

export function CodeText({ value, label = "Copy identifier", truncate, className = "" }: CodeTextProps) {
  const [copied, setCopied] = useState(false);
  const shown = truncate && value.length > truncate ? `${value.slice(0, truncate)}…` : value;

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard unavailable in non-secure context
    }
  }

  return (
    <span className={`rd-codetext ${className}`}>
      <code className="rd-codetext__val" title={value}>
        {shown}
      </code>
      <IconButton
        size="sm"
        variant="ghost"
        aria-label={copied ? "Copied" : label}
        icon={copied ? <CheckIcon size={16} /> : <CopyIcon size={16} />}
        onClick={handleCopy}
      />
    </span>
  );
}

export interface ChartCardProps {
  title: string;
  summary: string;
  sampleNote?: string;
  tableHeaders: string[];
  tableRows: (string | number)[][];
  children: ReactNode;
  className?: string;
}

export function ChartCard({
  title,
  summary,
  sampleNote,
  tableHeaders,
  tableRows,
  children,
  className = "",
}: ChartCardProps) {
  const [asTable, setAsTable] = useState(false);

  return (
    <section className={`rd-chart-card-v2 ${className}`}>
      <header className="rd-chart-card-v2__head">
        <div>
          <h3 className="rd-chart-card-v2__title">{title}</h3>
          <p className="rd-chart-card-v2__summary">{summary}</p>
        </div>
        <Button
          size="sm"
          variant="ghost"
          icon={asTable ? <BarChartIcon size={16} /> : <TableIcon size={16} />}
          onClick={() => setAsTable((v) => !v)}
        >
          {asTable ? "View as chart" : "View as table"}
        </Button>
      </header>
      <div className="rd-chart-card-v2__body">
        {asTable ? (
          <div className="rd-table-wrap">
            <table className="rd-table">
              <thead>
                <tr>
                  {tableHeaders.map((h) => (
                    <th key={h}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {tableRows.map((row, idx) => (
                  <tr key={idx}>
                    {row.map((cell, ci) => (
                      <td key={ci}>{cell}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          children
        )}
      </div>
      {sampleNote && <footer className="rd-chart-card-v2__note">{sampleNote}</footer>}
    </section>
  );
}
