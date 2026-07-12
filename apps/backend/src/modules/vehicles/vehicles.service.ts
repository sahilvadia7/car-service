import { pool } from '../../config/db';

export class VehiclesService {
  async createVehicle(customerId: number, data: any) {
    const { make, model, year, variant, fuel_type, transmission, color, license_plate, vin, current_odometer } = data;
    
    const res = await pool.query(
      `INSERT INTO vehicles (customer_id, make, model, year, variant, fuel_type, transmission, color, license_plate, vin, current_odometer)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11) RETURNING *`,
      [customerId, make, model, year, variant, fuel_type, transmission, color, license_plate, vin, current_odometer]
    );
    return res.rows[0];
  }

  async getVehicles(customerId: number) {
    const res = await pool.query('SELECT * FROM vehicles WHERE customer_id = $1 ORDER BY created_at DESC', [customerId]);
    return res.rows;
  }

  async getVehicleById(id: number, customerId: number) {
    const res = await pool.query('SELECT * FROM vehicles WHERE id = $1 AND customer_id = $2', [id, customerId]);
    if (res.rows.length === 0) throw new Error('Vehicle not found');
    return res.rows[0];
  }
}
