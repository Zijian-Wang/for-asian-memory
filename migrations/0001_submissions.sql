CREATE TABLE IF NOT EXISTS submissions (
  id TEXT PRIMARY KEY NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending_review'
    CHECK (status IN ('pending_review','approved','rejected')),
  entity_name TEXT NOT NULL,
  category TEXT NOT NULL CHECK (category IN ('person','politician','brand')),
  stance TEXT NOT NULL CHECK (stance IN ('support','context','watch')),
  event_date TEXT NOT NULL,
  fact TEXT NOT NULL,
  source_url TEXT NOT NULL,
  interest_link TEXT NOT NULL DEFAULT '',
  lang TEXT NOT NULL CHECK (lang IN ('en','zh','ko')),
  submitted_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS submissions_queue ON submissions(status, submitted_at);
