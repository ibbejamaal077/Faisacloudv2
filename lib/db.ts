import { Pool } from 'pg';

// Configure your PostgreSQL connection
console.log('DEBUG: DATABASE_URL:', process.env.DATABASE_URL ? 'Present' : 'Not Present');
console.log('DEBUG: DB_PORT before pool init:', process.env.DB_PORT);

let poolConfig: any = {};

if (process.env.DATABASE_URL) {
  poolConfig.connectionString = process.env.DATABASE_URL;
} else {
  // Fallback to individual parameters if DATABASE_URL is not set
  poolConfig = {
    connectionString: process.env.DATABASE_URL,
    password: process.env.DB_PASSWORD,
    port: parseInt(process.env.DB_PORT || '5432', 10),
  };
}

const pool = new Pool(poolConfig);

pool.on('connect', () => console.log('Database connected successfully.'));
pool.on('error', (err) => console.error('Database client error:', err));

console.log('DB_PASSWORD:', process.env.DB_PASSWORD ? '******' : 'NOT SET'); // Mask password for security
console.log('DB_PORT (from env):', process.env.DB_PORT);
console.log('DB_PORT (parsed):', parseInt(process.env.DB_PORT || '5432', 10));

export async function query(text: string, params?: any[]) {
  const client = await pool.connect();
  try {
    const res = await client.query(text, params);
    return res;
  } finally {
    client.release();
  }
}

export async function migrate() {
  console.log('Running database migrations...');
  let client;
  try {
    client = await pool.connect();
    await client.query(`
      CREATE TABLE IF NOT EXISTS migrations (
        id SERIAL PRIMARY KEY,
        name VARCHAR(255) UNIQUE NOT NULL,
        run_on TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );
    `);

    const appliedMigrations = await client.query('SELECT name FROM migrations;');
    const appliedMigrationNames = appliedMigrations.rows.map((row: any) => row.name);

    const fs = require('fs');
    const path = require('path');
    const migrationsDir = path.join(process.cwd(), 'lib/db/migrations');
    const migrationFiles = fs.readdirSync(migrationsDir).sort();

    for (const file of migrationFiles) {
      if (file.endsWith('.sql') && !appliedMigrationNames.includes(file)) {
        console.log(`Applying migration: ${file}`);
        const sql = fs.readFileSync(path.join(migrationsDir, file), 'utf8');
        await client.query(sql);
        await client.query('INSERT INTO migrations (name) VALUES ($1);', [file]);
        console.log(`Migration ${file} applied successfully.`);
      }
    }
    console.log('Database migrations completed.');
  } catch (error) {
    console.error('Database migration failed:', error);
    throw error;
  } finally {
    if (client) {
      client.release();
    }
  }
}

// Run migrations on application start (don't exit on failure for development)
migrate().catch((err) => {
  console.error('Failed to run migrations on startup:', err);
  console.log('Continuing without database migrations for development...');
});