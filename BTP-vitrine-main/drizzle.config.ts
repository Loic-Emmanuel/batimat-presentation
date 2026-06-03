// drizzle.config.ts
import { defineConfig } from 'drizzle-kit'

process.loadEnvFile?.()

export default defineConfig({
  schema:    './server/database/schema.ts',
  out:       './server/database/migrations',
  dialect:   'mysql',
  dbCredentials: {
    host:     process.env.DB_HOST     ?? 'localhost',
    user:     process.env.DB_USER     ?? 'root',
    port:     Number(process.env.DB_PORT || '3306'),
    password: process.env.DB_PASSWORD || undefined,
    database: process.env.DB_NAME     ?? 'btp_db',
  },
})
