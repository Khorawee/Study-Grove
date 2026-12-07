CREATE TABLE IF NOT EXISTS study_sessions (
 id TEXT PRIMARY KEY, owner TEXT NOT NULL REFERENCES guests(owner),
 mode TEXT NOT NULL, duration INTEGER NOT NULL CHECK (duration > 0),
 task_id TEXT REFERENCES records(id) ON DELETE SET NULL,
 finished TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS study_sessions_owner ON study_sessions(owner,finished);
ALTER TABLE timers ADD COLUMN task_id TEXT REFERENCES records(id) ON DELETE SET NULL;
