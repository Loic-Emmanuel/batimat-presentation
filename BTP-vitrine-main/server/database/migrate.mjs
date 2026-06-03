import { migrate } from 'drizzle-orm/mysql2/migrator'
import mysql from 'mysql2/promise'
import { drizzle } from 'drizzle-orm/mysql2'

// Load environment variables
if (process.loadEnvFile) {
  process.loadEnvFile()
}

async function runMigrations() {
  const connection = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    port: Number(process.env.DB_PORT || 3306),
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'btp_db',
  })

  const db = drizzle(connection)

  console.log('⏳ Running migrations...')

  await migrate(db, { migrationsFolder: './server/database/migrations' })

  console.log('✅ Migrations completed successfully!')

  await connection.end()
}

runMigrations().catch((err) => {
  console.error('❌ Migration failed:', err)
  process.exit(1)
})
