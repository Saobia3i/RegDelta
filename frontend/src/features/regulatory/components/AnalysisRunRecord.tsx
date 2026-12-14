import { Card, CodeText } from "../../../components";
import type { DocumentResult } from "../types";

function costLabel(run: DocumentResult["run"]): string {
  if (run.provider === "ollama") return "$0.000000 (local)";
  if (run.cost_usd == null) return "Cost not reported";
  return `$${run.cost_usd.toFixed(6)}`;
}

export function AnalysisRunRecord({ run }: { run: DocumentResult["run"] }) {
  return (
    <Card title="Run record">
      <dl className="rd-run-record">
        <div>
          <dt>Provider</dt>
          <dd>{run.provider === "ollama" ? "Local Ollama" : run.provider}</dd>
        </div>
        <div>
          <dt>Model</dt>
          <dd className="mono">{run.model}</dd>
        </div>
        <div>
          <dt>Request ID</dt>
          <dd>
            {run.request_id ? (
              <CodeText value={run.request_id} label="Copy request ID" truncate={20} />
            ) : (
              "Not reported"
            )}
          </dd>
        </div>
        <div>
          <dt>Tokens</dt>
          <dd>
            {run.input_tokens.toLocaleString()} input · {run.output_tokens.toLocaleString()} output
          </dd>
        </div>
        <div>
          <dt>Cost</dt>
          <dd>{costLabel(run)}</dd>
        </div>
        <div>
          <dt>Latency</dt>
          <dd>{run.latency_ms.toLocaleString()} ms</dd>
        </div>
      </dl>
    </Card>
  );
}
