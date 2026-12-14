import { Banner, Button, Card } from "../../../components";
import { explainApiError } from "../errorCopy";

interface AnalysisErrorPanelProps {
  message: string;
  canRetry: boolean;
  onRetry: () => void;
  onOpenSettings: () => void;
}

export function AnalysisErrorPanel({
  message,
  canRetry,
  onRetry,
  onOpenSettings,
}: AnalysisErrorPanelProps) {
  const copy = explainApiError(message);

  return (
    <Card title="Analysis did not complete">
      <div className="rd-analysis-error">
        <Banner tone="unsupported" title={copy.title}>
          {copy.meaning}
        </Banner>
        <p>
          <b>Next step:</b> {copy.nextStep}
        </p>
        <p className="rd-analysis-error__detail">
          <b>Server detail:</b> {copy.detail}
        </p>
        <div className="rd-analysis-error__actions">
          <Button size="sm" variant="primary" disabled={!canRetry} onClick={onRetry}>
            Retry analysis
          </Button>
          <Button size="sm" variant="secondary" onClick={onOpenSettings}>
            Open provider settings
          </Button>
        </div>
      </div>
    </Card>
  );
}
