import { pool } from '../config/db';

const resetDb = async () => {
  try {
    console.log('Resetting database...');
    await pool.query('DROP SCHEMA public CASCADE; CREATE SCHEMA public;');
    console.log('Database reset successfully.');
  } catch (error) {
    console.error('Failed to reset database:', error);
  } finally {
    await pool.end();
  }
};

resetDb();
