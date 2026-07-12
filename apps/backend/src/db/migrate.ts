import fs from 'fs';
import path from 'path';
import { pool } from '../config/db';

const runMigrations = async () => {
  try {
    const migrationsDir = path.join(__dirname, 'migrations');
    const files = fs.readdirSync(migrationsDir).sort();

    for (const file of files) {
      if (!file.endsWith('.sql')) continue;
      
      const sql = fs.readFileSync(path.join(migrationsDir, file), 'utf-8');
      console.log(`Running migration: ${file}`);
      
      try {
        await pool.query(sql);
        console.log(`Migration ${file} completed successfully`);
      } catch (err: any) {
        if (err.code === '42710' || err.code === '42P07') {
          console.log(`Migration ${file} already applied (partially or fully). Skipping...`);
        } else {
          throw err;
        }
      }
    }
  } catch (error) {
    console.error('Migration failed:', error);
  } finally {
    pool.end();
  }
};

runMigrations();
