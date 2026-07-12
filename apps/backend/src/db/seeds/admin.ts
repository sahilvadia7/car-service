import bcrypt from 'bcrypt';
import { pool } from '../../config/db';
import { env } from '../../config/env';

export const seedAdmin = async () => {
  const email = env.ADMIN_EMAIL || 'admin@carcare.com';
  const password = env.ADMIN_PASSWORD || 'Admin@1234';

  const checkUser = await pool.query('SELECT id FROM users WHERE email = $1', [email]);
  if (checkUser.rows.length > 0) {
    console.log('Super Admin already exists.');
    return;
  }

  const hash = await bcrypt.hash(password, 12);

  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const userRes = await client.query(
      `INSERT INTO users (email, password_hash, role, is_verified, is_active) 
       VALUES ($1, $2, 'super_admin', true, true) RETURNING id`,
      [email, hash]
    );
    const userId = userRes.rows[0].id;

    await client.query(
      `INSERT INTO staff_profiles (user_id, full_name, employee_id, designation)
       VALUES ($1, 'Super Admin', 'EMP-ADMIN-01', 'System Administrator')`,
      [userId]
    );

    await client.query('COMMIT');
    console.log('Super Admin seeded successfully.');
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('Error seeding admin:', err);
  } finally {
    client.release();
  }
};
