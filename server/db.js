import { DatabaseSync } from 'node:sqlite'
import { mkdirSync } from 'node:fs'
import { dirname } from 'node:path'

const path = process.env.DB_PATH || 'data/notes.db'
mkdirSync(dirname(path), { recursive: true })

const db = new DatabaseSync(path)
db.exec(`
  CREATE TABLE IF NOT EXISTS notes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    content TEXT NOT NULL DEFAULT '',
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  )
`)

const now = () => new Date().toISOString()

export const list = () => db.prepare('SELECT * FROM notes ORDER BY updated_at DESC, id DESC').all()
export const get = (id) => db.prepare('SELECT * FROM notes WHERE id = ?').get(id)

export function create({ title, content }) {
  const time = now()
  const { lastInsertRowid } = db
    .prepare('INSERT INTO notes (title, content, created_at, updated_at) VALUES (?, ?, ?, ?)')
    .run(title, content, time, time)
  return get(lastInsertRowid)
}

export function update(id, { title, content }) {
  const { changes } = db
    .prepare('UPDATE notes SET title = ?, content = ?, updated_at = ? WHERE id = ?')
    .run(title, content, now(), id)
  return changes ? get(id) : undefined
}

export const remove = (id) => db.prepare('DELETE FROM notes WHERE id = ?').run(id).changes > 0
