import { drizzle, type PostgresJsDatabase } from 'drizzle-orm/postgres-js'
import postgres from 'postgres'

import * as schema from './schema'

type Database = PostgresJsDatabase<typeof schema>

let instance: Database | undefined

export function getDb(): Database {
  if (instance) return instance

  const connectionString = process.env.DATABASE_URL

  if (!connectionString) {
    throw new Error('DATABASE_URL is missing')
  }

  const client = postgres(connectionString, {
    prepare: false,
  })

  instance = drizzle(client, { schema })
  return instance
}

export const db = new Proxy({} as Database, {
  get(_target, prop) {
    const real = getDb()
    const value = Reflect.get(real, prop, real)
    return typeof value === 'function' ? value.bind(real) : value
  },
})
