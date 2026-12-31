CREATE TABLE accounts (id TEXT PRIMARY KEY, email TEXT NOT NULL, name TEXT NOT NULL, created_at TEXT NOT NULL, last_seen TEXT NOT NULL);
--> statement-breakpoint
CREATE TABLE documents (id TEXT PRIMARY KEY, user_id TEXT NOT NULL, kind TEXT NOT NULL, title TEXT NOT NULL, payload TEXT NOT NULL, updated_at TEXT NOT NULL, FOREIGN KEY(user_id) REFERENCES accounts(id));
--> statement-breakpoint
CREATE INDEX documents_owner ON documents(user_id,updated_at);
--> statement-breakpoint
CREATE TABLE payments (id TEXT PRIMARY KEY, user_id TEXT NOT NULL, amount INTEGER NOT NULL, method TEXT NOT NULL, reference TEXT NOT NULL UNIQUE, status TEXT NOT NULL DEFAULT 'pending', created_at TEXT NOT NULL, reviewed_at TEXT, reviewed_by TEXT, FOREIGN KEY(user_id) REFERENCES accounts(id));
--> statement-breakpoint
CREATE INDEX payments_owner ON payments(user_id, status);
--> statement-breakpoint
CREATE TABLE downloads (id TEXT PRIMARY KEY, user_id TEXT NOT NULL, document_id TEXT NOT NULL, format TEXT NOT NULL, created_at TEXT NOT NULL);
--> statement-breakpoint
CREATE TABLE sync_state (id INTEGER PRIMARY KEY CHECK(id=1), updated_at TEXT NOT NULL);
