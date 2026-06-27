import { sql } from 'drizzle-orm'
import {
  check,
  index,
  integer,
  primaryKey,
  sqliteTable as table,
  text,
  uniqueIndex
} from 'drizzle-orm/sqlite-core'

export const users = table(
  'users',
  {
    id: integer().primaryKey({ autoIncrement: true }),
    avatar: text().notNull(),
    firstName: text('first_name').notNull(),
    lastName: text('last_name').notNull(),
    age: integer().notNull(),
    nationality: text().notNull(),
    createdAt: integer('created_at', { mode: 'timestamp' })
      .notNull()
      .default(sql`(unixepoch())`)
  },
  table => [
    check('users_age_check', sql`${table.age} BETWEEN 0 AND 120`),
    check('users_first_name_not_empty', sql`length(${table.firstName}) > 0`),
    check('users_last_name_not_empty', sql`length(${table.lastName}) > 0`),
    index('users_first_name_idx').on(table.firstName),
    index('users_last_name_idx').on(table.lastName),
    index('users_age_idx').on(table.age),
    index('users_nationality_idx').on(table.nationality)
  ]
)

export const hobbies = table(
  'hobbies',
  {
    id: integer().primaryKey({ autoIncrement: true }),
    name: text().notNull()
  },
  table => [uniqueIndex('hobbies_name_unique').on(table.name)]
)

// relation table for users and hobbies
export const userHobbies = table(
  'user_hobbies',
  {
    userId: integer()
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    hobbyId: integer()
      .notNull()
      .references(() => hobbies.id, { onDelete: 'cascade' })
  },
  table => [
    primaryKey({
      columns: [table.userId, table.hobbyId]
    }),
    index('user_hobbies_hobby_id_user_id_idx').on(table.hobbyId, table.userId)
  ]
)

export const seedMetadata = table('seed_metadata', {
  key: text().primaryKey(),
  value: text().notNull()
})
