import { drizzle } from 'drizzle-orm/mysql2'
import mysql from 'mysql2/promise'
import * as schema from '../database/schema.ts'

process.loadEnvFile?.()

export const pool = mysql.createPool({
  host:     process.env.DB_HOST     ?? 'localhost',
  user:     process.env.DB_USER     ?? 'root',
  port:     Number(process.env.DB_PORT || '3306'),
  password: process.env.DB_PASSWORD ?? '',
  database: process.env.DB_NAME     ?? 'btp_db',
})

export const db = drizzle(pool, { schema, mode: 'default' })
