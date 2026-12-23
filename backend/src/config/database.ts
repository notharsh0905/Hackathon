import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';

export interface SqliteDatabaseHandle {
  db: DatabaseSync;
  location: string;
  close: () => void;
}

/**
 * Parses DATABASE_URL for the local SQLite driver.
 * Supported formats:
 *   - ":memory:"
 *   - "file:./data/sustainovate.db"
 *   - "sqlite:./data/sustainovate.db"
 *   - "./data/sustainovate.db"
 */
export function resolveSqlitePath(databaseUrl: string): string {
  const trimmed = databaseUrl.trim();
  if (trimmed === '' || trimmed === ':memory:') {
    return ':memory:';
  }

  if (trimmed.startsWith('postgres://') || trimmed.startsWith('postgresql://')) {
    throw new Error(
      'PostgreSQL DATABASE_URL detected, but only the SQLite local repository is currently wired. Add a PostgreSQL RegistrationRepository adapter before switching.',
    );
  }

  let filePath = trimmed;
  if (trimmed.startsWith('file:')) {
    filePath = trimmed.slice('file:'.length);
  } else if (trimmed.startsWith('sqlite:')) {
    filePath = trimmed.slice('sqlite:'.length);
  }

  if (filePath === ':memory:') {
    return ':memory:';
  }

  return path.resolve(process.cwd(), filePath);
}

const CREATE_REGISTRATIONS_TABLE_SQL = `
CREATE TABLE IF NOT EXISTS registrations (
  id TEXT PRIMARY KEY,
  full_name TEXT NOT NULL,
  email TEXT NOT NULL COLLATE NOCASE UNIQUE,
  phone TEXT NOT NULL,
  program_level TEXT NOT NULL,
  department TEXT NOT NULL,
  roll_number TEXT NOT NULL COLLATE NOCASE UNIQUE,
  focus_area TEXT NOT NULL,
  idea_title TEXT,
  idea_summary TEXT,
  created_at TEXT NOT NULL
);
`;

export function createSqliteDatabase(databaseUrl: string): SqliteDatabaseHandle {
  const location = resolveSqlitePath(databaseUrl);

  if (location !== ':memory:') {
    fs.mkdirSync(path.dirname(location), { recursive: true });
  }

  const db = new DatabaseSync(location);
  db.exec('PRAGMA journal_mode = WAL;');
  db.exec('PRAGMA foreign_keys = ON;');
  db.exec(CREATE_REGISTRATIONS_TABLE_SQL);

  return {
    db,
    location,
    close: () => {
      db.close();
    },
  };
}
