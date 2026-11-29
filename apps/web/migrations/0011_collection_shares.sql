CREATE TABLE collection_shares (
  id           TEXT PRIMARY KEY,
  owner_hash   TEXT NOT NULL,
  content_hash TEXT NOT NULL,
  name         TEXT NOT NULL,
  content      TEXT NOT NULL,
  created_at   INTEGER NOT NULL,
  UNIQUE (owner_hash, content_hash)
);

CREATE INDEX collection_shares_owner_created_at ON collection_shares (owner_hash, created_at DESC);
