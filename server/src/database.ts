import { mkdirSync } from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';

// Правила «один человек - один шар» и «не больше одного приза» держит сама база:
// PRIMARY KEY и UNIQUE не дадут записать второй, даже если в коде будет ошибка.
const SCHEMA = `
  PRAGMA busy_timeout = 5000;

  CREATE TABLE IF NOT EXISTS balls (
    user_id    INTEGER PRIMARY KEY,
    slot       INTEGER NOT NULL UNIQUE,
    kind       INTEGER NOT NULL,
    wish       TEXT    NOT NULL,
    author     TEXT    NOT NULL,
    hidden     INTEGER NOT NULL DEFAULT 0,
    created_at TEXT    NOT NULL
  );

  CREATE TABLE IF NOT EXISTS prizes (
    id        INTEGER PRIMARY KEY,
    title     TEXT NOT NULL,
    secret    TEXT NOT NULL,
    winner_id INTEGER UNIQUE REFERENCES balls (user_id)
  );

  CREATE TABLE IF NOT EXISTS draw (
    id      INTEGER PRIMARY KEY CHECK (id = 1),
    done_at TEXT NOT NULL
  );
`;

export function openDatabase(file: string): DatabaseSync {
  if (file !== ':memory:') mkdirSync(path.dirname(file), { recursive: true });

  const db = new DatabaseSync(file);
  db.exec(SCHEMA);
  return db;
}
