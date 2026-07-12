import { pool } from '../../config/db';

export const seedBays = async () => {
  const client = await pool.connect();
  try {
    const locations = await client.query('SELECT id FROM workshop_locations');
    
    for (const loc of locations.rows) {
      // Check if bays already exist for this location
      const check = await client.query('SELECT id FROM bays WHERE location_id = $1', [loc.id]);
      if (check.rows.length === 0) {
        // Create 4 bays for each location
        for (let i = 1; i <= 4; i++) {
          await client.query(
            `INSERT INTO bays (location_id, bay_number, status)
             VALUES ($1, $2, 'free')`,
            [loc.id, `Bay ${i}`]
          );
        }
      }
    }
    console.log('Workshop bays seeded successfully.');
  } catch (err) {
    console.error('Error seeding bays:', err);
  } finally {
    client.release();
  }
};
