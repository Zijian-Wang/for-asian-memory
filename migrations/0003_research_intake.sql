CREATE TABLE IF NOT EXISTS research_intake_evidence (
  record_id TEXT NOT NULL,
  revision_id TEXT NOT NULL,
  kind TEXT NOT NULL CHECK (kind IN ('candidate','lead')),
  intake_id TEXT REFERENCES intake_queue(id),
  status TEXT NOT NULL DEFAULT 'pending_review' CHECK (status IN ('pending_review','approved','rejected')),
  payload_json TEXT NOT NULL CHECK (json_valid(payload_json)),
  imported_at TEXT NOT NULL,
  PRIMARY KEY (record_id, revision_id),
  CHECK ((kind = 'candidate' AND intake_id IS NOT NULL AND intake_id = record_id)
      OR (kind = 'lead' AND intake_id IS NULL))
);
