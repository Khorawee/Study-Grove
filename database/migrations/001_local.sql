PRAGMA foreign_keys=ON;
CREATE TABLE IF NOT EXISTS guests (owner TEXT PRIMARY KEY);
CREATE TABLE IF NOT EXISTS records (
 id TEXT PRIMARY KEY, owner TEXT NOT NULL REFERENCES guests(owner), kind TEXT NOT NULL,
 title TEXT NOT NULL, detail TEXT NOT NULL, day TEXT NOT NULL, status TEXT NOT NULL,
 revision INTEGER NOT NULL DEFAULT 1, created TEXT NOT NULL, updated TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS records_owner_kind ON records(owner,kind);
CREATE TABLE IF NOT EXISTS ledger (
 owner TEXT NOT NULL REFERENCES guests(owner), event TEXT NOT NULL, xp INTEGER NOT NULL,
 coins INTEGER NOT NULL, created TEXT NOT NULL, PRIMARY KEY(owner,event)
);
CREATE TABLE IF NOT EXISTS inventory (owner TEXT REFERENCES guests(owner), item TEXT, PRIMARY KEY(owner,item));
CREATE TABLE IF NOT EXISTS timers (owner TEXT PRIMARY KEY REFERENCES guests(owner), mode TEXT NOT NULL, duration INTEGER NOT NULL, remaining INTEGER NOT NULL, started INTEGER);
CREATE TABLE IF NOT EXISTS imports (owner TEXT REFERENCES guests(owner),original TEXT,id TEXT REFERENCES records(id) ON DELETE CASCADE,PRIMARY KEY(owner,original));
CREATE TABLE IF NOT EXISTS versions (owner TEXT REFERENCES guests(owner),id TEXT REFERENCES records(id) ON DELETE CASCADE,revision INTEGER,detail TEXT,updated TEXT,PRIMARY KEY(owner,id,revision));
