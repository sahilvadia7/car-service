import { pool } from '../../config/db';

export const seedServices = async () => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    // 1. Seed Categories
    const categoriesData = [
      { name: 'General Maintenance', icon: 'Settings', order: 1 },
      { name: 'Mechanical Repair', icon: 'Wrench', order: 2 },
      { name: 'Electrical & Battery', icon: 'BatteryCharging', order: 3 },
      { name: 'AC & Heating', icon: 'Snowflake', order: 4 },
    ];

    const categoryIds: Record<string, number> = {};

    for (const cat of categoriesData) {
      const check = await client.query('SELECT id FROM service_categories WHERE name = $1', [cat.name]);
      if (check.rows.length === 0) {
        const res = await client.query(
          `INSERT INTO service_categories (name, icon, display_order, is_active)
           VALUES ($1, $2, $3, true) RETURNING id`,
          [cat.name, cat.icon, cat.order]
        );
        categoryIds[cat.name] = res.rows[0].id;
      } else {
        categoryIds[cat.name] = check.rows[0].id;
      }
    }

    // 2. Seed Services
    const servicesData = [
      {
        catName: 'General Maintenance',
        name: 'Oil & Filter Change',
        desc: 'Premium synthetic engine oil replacement and high-grade filter installation.',
        duration: 45,
        price: 49.00
      },
      {
        catName: 'General Maintenance',
        name: 'Full Multi-Point Inspection',
        desc: 'Comprehensive check of fluids, belts, suspension, brakes, and diagnostic scanning.',
        duration: 60,
        price: 89.00
      },
      {
        catName: 'Mechanical Repair',
        name: 'Front Brake Pads Replacement',
        desc: 'Premium ceramic brake pads replacement, rotor inspection, and fluid checks.',
        duration: 90,
        price: 129.00
      },
      {
        catName: 'Electrical & Battery',
        name: 'Battery Diagnostic & Replacement',
        desc: 'Load testing, terminal cleaning, and replacement with standard heavy-duty units.',
        duration: 30,
        price: 29.00
      },
      {
        catName: 'Mechanical Repair',
        name: 'Engine Diagnostic Scan',
        desc: 'OBD-II scanner fault code retrieval, sensor data analysis, and master tech evaluation.',
        duration: 60,
        price: 99.00
      },
      {
        catName: 'AC & Heating',
        name: 'AC Recharge & Leak Check',
        desc: 'Refrigerant vacuum leak testing, system recharge, and compressor performance checks.',
        duration: 75,
        price: 149.00
      }
    ];

    for (const s of servicesData) {
      const check = await client.query('SELECT id FROM services WHERE name = $1', [s.name]);
      if (check.rows.length === 0) {
        const catId = categoryIds[s.catName];
        if (catId) {
          await client.query(
            `INSERT INTO services (category_id, name, description, estimated_duration_mins, base_price, is_active)
             VALUES ($1, $2, $3, $4, $5, true)`,
            [catId, s.name, s.desc, s.duration, s.price]
          );
        }
      }
    }

    await client.query('COMMIT');
    console.log('Services and Categories seeded successfully.');
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('Error seeding services:', err);
  } finally {
    client.release();
  }
};
