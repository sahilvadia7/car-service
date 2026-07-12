import { pool } from '../config/db';
import { seedAdmin } from './seeds/admin';
import { seedLocations } from './seeds/locations';
import { seedBays } from './seeds/bays';
import { seedStaff } from './seeds/staff';
import { seedServices } from './seeds/services';

const runSeeders = async () => {
  try {
    console.log('Starting seeder...');
    await seedLocations();
    await seedBays();
    await seedStaff();
    await seedAdmin();
    await seedServices();
    console.log('Seeding completed successfully');
  } catch (error) {
    console.error('Seeding failed:', error);
  } finally {
    pool.end();
  }
};

runSeeders();
