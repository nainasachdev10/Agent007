import Database from "better-sqlite3";
import path from "path";
import { v4 as uuidv4 } from "uuid";

const DB_PATH = path.resolve(process.cwd(), "data", "sessions.db");

function ensureDir() {
  const fs = require("fs");
  const dir = path.dirname(DB_PATH);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
}

let _db: Database.Database | null = null;

function getDb(): Database.Database {
  if (_db) return _db;
  ensureDir();
  _db = new Database(DB_PATH);
  _db.pragma("journal_mode = WAL");

  _db.exec(`
    CREATE TABLE IF NOT EXISTS sessions (
      id TEXT PRIMARY KEY,
      template_id TEXT NOT NULL,
      title TEXT NOT NULL,
      form_data TEXT NOT NULL DEFAULT '{}',
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS messages (
      id TEXT PRIMARY KEY,
      session_id TEXT NOT NULL REFERENCES sessions(id),
      role TEXT NOT NULL CHECK (role IN ('user', 'assistant', 'system')),
      content TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE INDEX IF NOT EXISTS idx_messages_session ON messages(session_id, created_at);
    CREATE INDEX IF NOT EXISTS idx_sessions_updated ON sessions(updated_at DESC);
  `);

  return _db;
}

export interface Session {
  id: string;
  template_id: string;
  title: string;
  form_data: string;
  created_at: string;
  updated_at: string;
}

export interface Message {
  id: string;
  session_id: string;
  role: "user" | "assistant" | "system";
  content: string;
  created_at: string;
}

export function createSession(templateId: string, title: string, formData: Record<string, unknown>): Session {
  const db = getDb();
  const id = uuidv4();
  const now = new Date().toISOString();
  db.prepare(
    `INSERT INTO sessions (id, template_id, title, form_data, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?)`
  ).run(id, templateId, title, JSON.stringify(formData), now, now);
  return { id, template_id: templateId, title, form_data: JSON.stringify(formData), created_at: now, updated_at: now };
}

export function getSession(id: string): Session | undefined {
  const db = getDb();
  return db.prepare(`SELECT * FROM sessions WHERE id = ?`).get(id) as Session | undefined;
}

export function listSessions(limit = 50): Session[] {
  const db = getDb();
  return db.prepare(`SELECT * FROM sessions ORDER BY updated_at DESC LIMIT ?`).all(limit) as Session[];
}

export function touchSession(id: string): void {
  const db = getDb();
  db.prepare(`UPDATE sessions SET updated_at = datetime('now') WHERE id = ?`).run(id);
}

export function addMessage(sessionId: string, role: "user" | "assistant" | "system", content: string): Message {
  const db = getDb();
  const id = uuidv4();
  const now = new Date().toISOString();
  db.prepare(
    `INSERT INTO messages (id, session_id, role, content, created_at) VALUES (?, ?, ?, ?, ?)`
  ).run(id, sessionId, role, content, now);
  touchSession(sessionId);
  return { id, session_id: sessionId, role, content, created_at: now };
}

export function getMessages(sessionId: string): Message[] {
  const db = getDb();
  return db.prepare(`SELECT * FROM messages WHERE session_id = ? ORDER BY created_at ASC`).all(sessionId) as Message[];
}

export function deleteSession(id: string): void {
  const db = getDb();
  db.prepare(`DELETE FROM messages WHERE session_id = ?`).run(id);
  db.prepare(`DELETE FROM sessions WHERE id = ?`).run(id);
}
