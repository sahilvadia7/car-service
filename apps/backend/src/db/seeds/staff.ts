import bcrypt from 'bcrypt';
import { pool } from '../../config/db';

export const seedStaff = async () => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    
    const locations = await client.query('SELECT id FROM workshop_locations LIMIT 2');
    if (locations.rows.length === 0) return;

    const loc1 = locations.rows[0].id;
    const loc2 = locations.rows[1]?.id || loc1;

    const staffData = [
      { email: 'tech1@carcare.com', name: 'John Mechanic', role: 'technician', loc: loc1, desg: 'Senior Technician' },
      { email: 'tech2@carcare.com', name: 'Mike Repair', role: 'technician', loc: loc1, desg: 'Engine Specialist' },
      { email: 'recep1@carcare.com', name: 'Sarah Frontdesk', role: 'receptionist', loc: loc1, desg: 'Front Desk Lead' },
      { email: 'manager1@carcare.com', name: 'James Manager', role: 'manager', loc: loc1, desg: 'Workshop Manager' },
      { email: 'tech3@carcare.com', name: 'David Service', role: 'technician', loc: loc2, desg: 'Brake Specialist' },
    ];

    const passwordHash = await bcrypt.hash('Staff@1234', 12);

    for (const s of staffData) {
      const check = await client.query('SELECT id FROM users WHERE email = $1', [s.email]);
      if (check.rows.length === 0) {
        const userRes = await client.query(
          `INSERT INTO users (email, password_hash, role, is_verified, is_active)
           VALUES ($1, $2, $3, true, true) RETURNING id`,
          [s.email, passwordHash, s.role]
        );
        const userId = userRes.rows[0].id;

        await client.query(
          `INSERT INTO staff_profiles (user_id, full_name, designation, workshop_location_id, is_on_duty, employee_id)
           VALUES ($1, $2, $3, $4, true, $5)`,
          [userId, s.name, s.desg, s.loc, `EMP-${s.role.toUpperCase()}-${userId}`]
        );
      }
    }

    await client.query('COMMIT');
    console.log('Staff members seeded successfully.');
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('Error seeding staff:', err);
  } finally {
    client.release();
  }
};
