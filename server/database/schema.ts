import { check, integer, primaryKey, sqliteTable, text } from 'drizzle-orm/sqlite-core'
import { sql } from 'drizzle-orm'

export const users = sqliteTable('users', {
  id: text('id').primaryKey(),
  email: text('email').notNull().unique(),
  passwordHash: text('password_hash').notNull(),
  createdAt: integer('created_at', { mode: 'timestamp_ms' }).notNull(),
})

export const bottles = sqliteTable('bottles', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  appellation: text('appellation').notNull(),
  region: text('region').notNull(),
  year: text('year').notNull(),
  color: text('color').notNull(),
  pairing: text('pairing').notNull(),
  boughtAt: text('bought_at').notNull(),
  tastedAt: text('tasted_at'),
  note: text('note').notNull(),
  image: text('image').notNull(),
})

export const userBottles = sqliteTable('user_bottles', {
  userId: text('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  bottleId: text('bottle_id').notNull().references(() => bottles.id, { onDelete: 'cascade' }),
  shelf: text('shelf').notNull(),
  consumedAt: integer('consumed_at', { mode: 'timestamp_ms' }),
  recommendedFromBottleId: text('recommended_from_bottle_id').references(() => bottles.id, { onDelete: 'set null' }),
  updatedAt: integer('updated_at', { mode: 'timestamp_ms' }).notNull(),
}, (table) => [
  primaryKey({ columns: [table.userId, table.bottleId] }),
  check('user_bottles_shelf_check', sql`${table.shelf} in ('cellar', 'drunk', 'wishlist')`),
])
