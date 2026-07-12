import { pool } from '../../config/db';

const locations = [
  {
    name: 'Downtown Workshop',
    address: '123 Main St',
    city: 'Metropolis',
    phone: '555-0100',
    email: 'downtown@carcare.com',
    gst_number: 'GST123456789',
    lat: 40.7128,
    lng: -74.0060,
  },
  {
    name: 'Uptown Service Center',
    address: '456 High St',
    city: 'Metropolis',
    phone: '555-0200',
    email: 'uptown@carcare.com',
    gst_number: 'GST987654321',
    lat: 40.7589,
    lng: -73.9851,
  }
];

export const seedLocations = async () => {
  const client = await pool.connect();
  try {
    for (const loc of locations) {
      const res = await client.query('SELECT id FROM workshop_locations WHERE name = $1', [loc.name]);
      if (res.rows.length === 0) {
        await client.query(
          `INSERT INTO workshop_locations (name, address, city, phone, email, gst_number, lat, lng)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
          [loc.name, loc.address, loc.city, loc.phone, loc.email, loc.gst_number, loc.lat, loc.lng]
        );
      }
    }
    console.log('Locations seeded successfully.');
  } catch (err) {
    console.error('Error seeding locations:', err);
  } finally {
    client.release();
  }
};
