import { mkdirSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import Database from 'better-sqlite3'
import { drizzle } from 'drizzle-orm/better-sqlite3'
import * as schema from './schema.js'

const databasePath = resolve(
  process.env.DATABASE_URL || './data/directory.sqlite'
)

mkdirSync(dirname(databasePath), { recursive: true })

export const sqlite = new Database(databasePath)

sqlite.pragma('journal_mode = WAL')
sqlite.pragma('foreign_keys = ON')
sqlite.pragma('synchronous = NORMAL')
sqlite.pragma('busy_timeout = 5000')

export const db = drizzle(sqlite, { schema, casing: 'snake_case' })

export function closeConnection (): void {
  if (sqlite.open) {
    sqlite.close()
  }
}
