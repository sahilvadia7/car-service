import { pool } from '../../config/db';

export class StaffService {
  async getTechniciansByLocation(locationId: number) {
    const res = await pool.query(
      `SELECT u.id, sp.full_name, sp.designation, sp.is_on_duty
       FROM users u
       JOIN staff_profiles sp ON u.id = sp.user_id
       WHERE u.role = 'technician' 
         AND sp.workshop_location_id = $1 
         AND u.is_active = true
       ORDER BY sp.is_on_duty DESC, sp.full_name`,
      [locationId]
    );
    return res.rows;
  }

  async getWorkshopBays(locationId: number) {
    const res = await pool.query(
      `SELECT wb.*, wb.bay_number as name,
        (SELECT COUNT(*) FROM service_orders so WHERE so.bay_id = wb.id AND so.status NOT IN ('completed', 'cancelled')) as active_jobs
       FROM bays wb
       WHERE wb.location_id = $1
       ORDER BY wb.bay_number ASC`,
      [locationId]
    );
    return res.rows;
  }

  async findBestTechnician(locationId: number) {
    const res = await pool.query(
      `SELECT u.id, sp.full_name
       FROM users u
       JOIN staff_profiles sp ON u.id = sp.user_id
       WHERE u.role = 'technician' 
         AND sp.workshop_location_id = $1 
         AND u.is_active = true
         AND sp.is_on_duty = true
         AND NOT EXISTS (
           SELECT 1 FROM service_orders so 
           WHERE so.assigned_technician_id = u.id 
             AND so.status NOT IN ('completed', 'cancelled')
         )
       ORDER BY sp.jobs_completed_today ASC, sp.last_job_completed_at ASC NULLS FIRST
       LIMIT 1`,
      [locationId]
    );
    return res.rows[0];
  }

  async getAvailableBay(locationId: number) {
    const res = await pool.query(
      `SELECT id, bay_number as name
       FROM bays wb
       WHERE wb.location_id = $1 
         AND NOT EXISTS (
           SELECT 1 FROM service_orders so 
           WHERE so.bay_id = wb.id 
             AND so.status NOT IN ('completed', 'cancelled')
         )
       LIMIT 1`,
      [locationId]
    );
    return res.rows[0];
  }
}
