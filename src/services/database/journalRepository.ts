import { getDb } from "./client";
import { generateId } from "../../utils/id";
import type { JournalEntry } from "../../types/models";

interface Row {
  id: string;
  user_id: string;
  created_at: string;
  updated_at: string;
  title: string;
  body: string;
  mood: JournalEntry["mood"];
  tags: string;
}

function fromRow(row: Row): JournalEntry {
  return {
    id: row.id,
    userId: row.user_id,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    title: row.title,
    body: row.body,
    mood: row.mood,
    tags: JSON.parse(row.tags || "[]"),
  };
}

export async function createJournalEntry(
  userId: string,
  data: { title: string; body: string; mood: JournalEntry["mood"]; tags: string[] }
): Promise<JournalEntry> {
  const db = await getDb();
  const id = generateId();
  const now = new Date().toISOString();
  await db.runAsync(
    `INSERT INTO journal_entries (id, user_id, created_at, updated_at, title, body, mood, tags)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?);`,
    [id, userId, now, now, data.title, data.body, data.mood, JSON.stringify(data.tags)]
  );
  return { id, userId, createdAt: now, updatedAt: now, ...data };
}

export async function updateJournalEntry(
  id: string,
  data: Partial<{ title: string; body: string; mood: JournalEntry["mood"]; tags: string[] }>
): Promise<void> {
  const db = await getDb();
  const fields: string[] = [];
  const values: (string | number | null)[] = [];
  if (data.title !== undefined) {
    fields.push("title = ?");
    values.push(data.title);
  }
  if (data.body !== undefined) {
    fields.push("body = ?");
    values.push(data.body);
  }
  if (data.mood !== undefined) {
    fields.push("mood = ?");
    values.push(data.mood);
  }
  if (data.tags !== undefined) {
    fields.push("tags = ?");
    values.push(JSON.stringify(data.tags));
  }
  fields.push("updated_at = ?");
  values.push(new Date().toISOString());
  values.push(id);
  await db.runAsync(`UPDATE journal_entries SET ${fields.join(", ")} WHERE id = ?;`, values);
}

export async function deleteJournalEntry(id: string): Promise<void> {
  const db = await getDb();
  await db.runAsync("DELETE FROM journal_entries WHERE id = ?;", [id]);
}

export async function getJournalEntries(userId: string): Promise<JournalEntry[]> {
  const db = await getDb();
  const rows = await db.getAllAsync<Row>(
    "SELECT * FROM journal_entries WHERE user_id = ? ORDER BY created_at DESC;",
    [userId]
  );
  return rows.map(fromRow);
}

export async function searchJournalEntries(
  userId: string,
  query: string
): Promise<JournalEntry[]> {
  const db = await getDb();
  const like = `%${query}%`;
  const rows = await db.getAllAsync<Row>(
    `SELECT * FROM journal_entries
     WHERE user_id = ? AND (title LIKE ? OR body LIKE ? OR tags LIKE ?)
     ORDER BY created_at DESC;`,
    [userId, like, like, like]
  );
  return rows.map(fromRow);
}
