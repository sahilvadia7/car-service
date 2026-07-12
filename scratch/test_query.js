const { Pool } = require('pg');
require('dotenv').config({ path: './.env' });

const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '5432', 10),
  user: process.env.DB_USER || process.env.POSTGRES_USER || 'postgres',
  password: process.env.DB_PASSWORD || process.env.POSTGRES_PASSWORD || 'postgres',
  database: process.env.DB_NAME || process.env.POSTGRES_DB || 'carcare',
});

async function testQuery() {
  try {
    const res = await pool.query(
      `SELECT so.*, 
              COALESCE(v.license_plate, b.guest_license_plate) as license_plate,
              COALESCE(cp.full_name, b.guest_name) as customer_name,
              l.name as location_name, sp.full_name as technician_name,
              (SELECT COALESCE(SUM(os.final_price), 0) FROM order_services os WHERE os.order_id = so.id) as services_total,
              (SELECT COALESCE(SUM(op.final_price), 0) FROM order_parts op WHERE op.order_id = so.id) as parts_total
       FROM service_orders so
       JOIN bookings b ON so.booking_id = b.id
       LEFT JOIN vehicles v ON b.vehicle_id = v.id
       LEFT JOIN users u ON b.customer_id = u.id
       LEFT JOIN customer_profiles cp ON b.customer_id = cp.user_id
       LEFT JOIN workshop_locations l ON b.location_id = l.id
       LEFT JOIN staff_profiles sp ON so.assigned_technician_id = sp.user_id
       ORDER BY so.created_at DESC`
    );
    console.log('Query successful, rows:', res.rows.length);
  } catch (err) {
    console.error('Query failed:', err.message);
  } finally {
    await pool.end();
    process.exit();
  }
}

testQuery();
