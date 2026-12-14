import {
  AlertTriangleIcon,
  Card,
  CheckCircleIcon,
  XCircleIcon,
} from "../../../components";
import type { QualityChecks } from "../types";

function CheckRow({
  passed,
  label,
  detail,
}: {
  passed: boolean;
  label: string;
  detail: string;
}) {
  return (
    <div className={`rd-quality-row rd-quality-row--${passed ? "pass" : "fail"}`}>
      <span className="rd-quality-row__icon" aria-hidden="true">
        {passed ? <CheckCircleIcon size={20} /> : <XCircleIcon size={20} />}
      </span>
      <span className="rd-quality-row__label">{label}</span>
      <span className="rd-quality-row__verdict">{passed ? "Pass" : "Fail"}</span>
      <span className="rd-quality-row__detail">{detail}</span>
    </div>
  );
}

export function QualityChecksPanel({ checks }: { checks: QualityChecks }) {
  const quotesPassed = checks.total_quotes > 0 && checks.verified_quotes >= checks.total_quotes;
  const overall =
    quotesPassed &&
    checks.section_ids_grounded &&
    checks.safe_language_passed &&
    checks.metrics_explained;
  const rate = `${(checks.quote_verify_rate * 100).toFixed(0)}%`;
  const referenced = checks.section_ids_referenced.length
    ? checks.section_ids_referenced.join(", ")
    : "No section IDs referenced in the summary";

  return (
    <Card
      title="Quality checks"
      actions={
        <span className={`rd-quality-summary rd-quality-summary--${overall ? "pass" : "fail"}`}>
          {overall ? <CheckCircleIcon size={16} /> : <XCircleIcon size={16} />}
          {overall ? "All checks passed" : "Review needed"}
        </span>
      }
    >
      <div className="rd-quality-list">
        <CheckRow
          passed={quotesPassed}
          label="Quotes verified against the PDF"
          detail={`${checks.verified_quotes}/${checks.total_quotes} verified (${rate})`}
        />
        <CheckRow
          passed={checks.section_ids_grounded}
          label="Section IDs grounded"
          detail={referenced}
        />
        <CheckRow
          passed={checks.safe_language_passed}
          label="Safe language passed"
          detail={
            checks.safe_language_passed
              ? "No compliance or certification claims found"
              : "Unsafe phrasing was removed or sanitized"
          }
        />
        <CheckRow
          passed={checks.metrics_explained}
          label="Comparison metrics explained"
          detail={
            checks.metrics_explained
              ? "Precision, recall, or unclear counts appear in the summary"
              : "The summary does not explain the comparison metrics"
          }
        />
      </div>

      <div className="rd-quality-warnings">
        <span className="rd-kicker">Warnings</span>
        {checks.warnings.length ? (
          <ul>
            {checks.warnings.map((warning, index) => (
              <li key={`${warning}-${index}`}>
                <AlertTriangleIcon size={16} />
                <span>{warning}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="muted">No warnings reported by the checker.</p>
        )}
      </div>
    </Card>
  );
}
