import { fileURLToPath } from 'node:url'
import { migrate } from 'drizzle-orm/better-sqlite3/migrator'
import { closeConnection, db } from './connection.js'

const migrationsFolder = fileURLToPath(
  new URL('../../drizzle', import.meta.url)
)

try {
  console.log('Running migrations...')
  await migrate(db, { migrationsFolder })
  console.log('Migrations completed successfully.')
} catch (error) {
  console.error('Error during migration:', error)
  process.exit(1)
} finally {
  closeConnection()
}
