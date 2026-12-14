export type WatchSourceType = "bundled" | "folder" | "url";

export interface WatchSourceResult {
  source_id?: string;
  name?: string;
  framework_code?: string;
  source_type?: string;
  source_uri?: string;
  status?: string;
  error?: string;
  previous_sha256?: string | null;
  new_version_detected?: boolean;
  current_sha256?: string;
  version_label?: string;
  checked_at?: string;
  bytes_checked?: number;
  queued?: boolean;
  job_id?: string;
}

export type WatchCheckResponse = WatchSourceResult;

export interface WatchSource {
  id: string;
  name: string;
  framework_code: string;
  source_type: string;
  source_uri: string;
  last_sha256: string | null;
  last_version_label: string | null;
  last_checked_at: string | null;
  last_change_detected_at: string | null;
  status: string;
  last_result?: WatchSourceResult | null;
}
