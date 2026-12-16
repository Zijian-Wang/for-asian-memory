CREATE TABLE IF NOT EXISTS intake_queue (
  id TEXT PRIMARY KEY NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending_review' CHECK (status IN ('pending_review','approved','rejected')),
  source_url TEXT NOT NULL,
  fact TEXT NOT NULL,
  lang TEXT NOT NULL CHECK (lang IN ('en','zh','ko')),
  correction_for TEXT,
  dedupe_key TEXT NOT NULL UNIQUE,
  submitted_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS intake_queue_status ON intake_queue(status, submitted_at);
CREATE TABLE IF NOT EXISTS intake_contact (
  submission_id TEXT PRIMARY KEY NOT NULL REFERENCES intake_queue(id) ON DELETE CASCADE,
  email TEXT NOT NULL
);
