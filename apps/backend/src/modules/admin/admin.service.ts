import { pool } from '../../config/db';
import bcrypt from 'bcrypt';
import { EmailService } from '../email/email.service';

const emailService = new EmailService();

export class AdminService {
  async getStats() {
    const [bookings, orders, revenue, locations, users] = await Promise.all([
      pool.query(`SELECT COUNT(*) as total FROM bookings`),
      pool.query(`SELECT COUNT(*) as total FROM service_orders WHERE status NOT IN ('completed','cancelled')`),
      pool.query(`SELECT 
        (SELECT COALESCE(SUM(final_price), 0) FROM order_services os JOIN service_orders so ON os.order_id = so.id WHERE so.status = 'completed') +
        (SELECT COALESCE(SUM(final_price), 0) FROM order_parts op JOIN service_orders so ON op.order_id = so.id WHERE so.status = 'completed') as total`),
      pool.query(`SELECT COUNT(*) as total FROM workshop_locations WHERE is_active = true`),
      pool.query(`SELECT COUNT(*) as total FROM users WHERE role = 'customer'`),
    ]);
    return {
      totalBookings: parseInt(bookings.rows[0].total),
      activeOrders: parseInt(orders.rows[0].total),
      totalRevenue: parseFloat(revenue.rows[0].total || 0),
      activeLocations: parseInt(locations.rows[0].total),
      totalCustomers: parseInt(users.rows[0].total),
    };
  }

  async getEmployees() {
    const res = await pool.query(
      `SELECT u.id, u.email, u.phone, u.role, u.is_active, u.created_at,
              sp.full_name, sp.employee_id, sp.designation, sp.is_on_duty,
              sp.shift_start, sp.shift_end,
              wl.name as location_name, wl.id as location_id
       FROM users u
       JOIN staff_profiles sp ON u.id = sp.user_id
       LEFT JOIN workshop_locations wl ON sp.workshop_location_id = wl.id
       WHERE u.role != 'customer'
       ORDER BY u.created_at DESC`
    );
    return res.rows;
  }

  async onboardEmployee(data: any) {
    const { fullName, email, phone, role, locationId, designation, employeeId, shiftStart, shiftEnd } = data;

    const check = await pool.query('SELECT id FROM users WHERE email = $1', [email]);
    if (check.rows.length > 0) throw new Error('Email already in use');

    // Generate a random secure password
    const tempPassword = Math.random().toString(36).slice(-10) + 'Aa1!';
    const hash = await bcrypt.hash(tempPassword, 12);

    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      const userRes = await client.query(
        `INSERT INTO users (email, phone, password_hash, role, is_verified, is_active)
         VALUES ($1, $2, $3, $4, true, true) RETURNING id`,
        [email, phone || null, hash, role]
      );
      const userId = userRes.rows[0].id;

      const empId = employeeId || `EMP-${Date.now()}`;
      await client.query(
        `INSERT INTO staff_profiles (user_id, full_name, employee_id, workshop_location_id, designation, shift_start, shift_end)
         VALUES ($1, $2, $3, $4, $5, $6, $7)`,
        [userId, fullName, empId, locationId || null, designation || null, shiftStart || null, shiftEnd || null]
      );

      await client.query('COMMIT');

      // Send welcome email with credentials
      await emailService.sendEmployeeWelcomeEmail(email, fullName, role, tempPassword).catch(() => {});

      return { id: userId, email, fullName, role, employeeId: empId, tempPassword };
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }
  }

  async updateEmployee(id: number, data: any) {
    const { role, designation, locationId, isActive, isOnDuty, shiftStart, shiftEnd } = data;

    if (role !== undefined) {
      await pool.query(`UPDATE users SET role = $1 WHERE id = $2`, [role, id]);
    }
    if (isActive !== undefined) {
      await pool.query(`UPDATE users SET is_active = $1 WHERE id = $2`, [isActive, id]);
    }
    if (data.password) {
      const hash = await bcrypt.hash(data.password, 12);
      await pool.query(`UPDATE users SET password_hash = $1 WHERE id = $2`, [hash, id]);
    }

    const updates: string[] = [];
    const values: any[] = [];
    let idx = 1;

    if (designation !== undefined) { updates.push(`designation = $${idx++}`); values.push(designation); }
    if (locationId !== undefined) { updates.push(`workshop_location_id = $${idx++}`); values.push(locationId); }
    if (isOnDuty !== undefined) { updates.push(`is_on_duty = $${idx++}`); values.push(isOnDuty); }
    if (shiftStart !== undefined) { updates.push(`shift_start = $${idx++}`); values.push(shiftStart); }
    if (shiftEnd !== undefined) { updates.push(`shift_end = $${idx++}`); values.push(shiftEnd); }

    if (updates.length > 0) {
      values.push(id);
      await pool.query(`UPDATE staff_profiles SET ${updates.join(', ')} WHERE user_id = $${idx}`, values);
    }

    // Handle Customer Profile updates (loyalty points)
    const { loyaltyPoints } = data;
    if (loyaltyPoints !== undefined) {
      await pool.query(`UPDATE customer_profiles SET loyalty_points = $1 WHERE user_id = $2`, [loyaltyPoints, id]);
    }

    return { success: true };
  }

  async getLocations() {
    const res = await pool.query(`SELECT * FROM workshop_locations ORDER BY name`);
    return res.rows;
  }

  async createLocation(data: any) {
    const { name, address, phone, email } = data;
    const res = await pool.query(
      `INSERT INTO workshop_locations (name, address, phone, email) VALUES ($1, $2, $3, $4) RETURNING *`,
      [name, address, phone, email]
    );
    return res.rows[0];
  }

  async updateLocation(id: number, data: any) {
    const { name, address, phone, email, isActive } = data;
    const res = await pool.query(
      `UPDATE workshop_locations SET name = $1, address = $2, phone = $3, email = $4, is_active = $5 WHERE id = $6 RETURNING *`,
      [name, address, phone, email, isActive, id]
    );
    return res.rows[0];
  }

  async getAllBookings() {
    const res = await pool.query(
      `SELECT b.*, u.email as customer_email,
              COALESCE(cp.full_name, b.guest_name) as customer_name,
              COALESCE(v.make, b.guest_make) as car_make,
              COALESCE(v.model, b.guest_model) as car_model,
              COALESCE(v.license_plate, b.guest_license_plate) as license_plate,
              l.name as location_name
       FROM bookings b
       LEFT JOIN users u ON b.customer_id = u.id
       LEFT JOIN customer_profiles cp ON b.customer_id = cp.user_id
       LEFT JOIN vehicles v ON b.vehicle_id = v.id
       LEFT JOIN workshop_locations l ON b.location_id = l.id
       ORDER BY b.created_at DESC`
    );
    return res.rows;
  }

  async getAllOrders() {
    const res = await pool.query(
      `SELECT so.*,
              COALESCE(v.license_plate, b.guest_license_plate) as license_plate,
              COALESCE(v.make, b.guest_make) as car_make,
              COALESCE(v.model, b.guest_model) as car_model,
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
       ORDER BY so.id DESC`
    );
    return res.rows;
  }

  async getOrderDetail(orderId: number) {
    const orderRes = await pool.query(
      `SELECT so.*,
              COALESCE(v.make, b.guest_make) as car_make,
              COALESCE(v.model, b.guest_model) as car_model,
              COALESCE(v.year::text, b.guest_year::text) as car_year,
              COALESCE(v.license_plate, b.guest_license_plate) as license_plate,
              COALESCE(cp.full_name, b.guest_name) as customer_name,
              COALESCE(u.email, b.guest_email) as customer_email,
              COALESCE(u.phone, b.guest_phone) as customer_phone,
              l.name as location_name, l.address as location_address,
              sp.full_name as technician_name
       FROM service_orders so
       JOIN bookings b ON so.booking_id = b.id
       LEFT JOIN vehicles v ON b.vehicle_id = v.id
       LEFT JOIN users u ON b.customer_id = u.id
       LEFT JOIN customer_profiles cp ON b.customer_id = cp.user_id
       LEFT JOIN workshop_locations l ON b.location_id = l.id
       LEFT JOIN staff_profiles sp ON so.assigned_technician_id = sp.user_id
       WHERE so.id = $1`,
      [orderId]
    );
    if (orderRes.rows.length === 0) throw new Error('Order not found');

    const [servicesRes, partsRes] = await Promise.all([
      pool.query(
        `SELECT os.*, COALESCE(s.name, os.technician_notes, 'Custom Service') as service_name, s.description FROM order_services os
         LEFT JOIN services s ON os.service_id = s.id
         WHERE os.order_id = $1`,
        [orderId]
      ),
      pool.query(`SELECT * FROM order_parts WHERE order_id = $1`, [orderId]),
    ]);

    return { ...orderRes.rows[0], services: servicesRes.rows, parts: partsRes.rows };
  }

  async getAllCustomers() {
    const res = await pool.query(
      `SELECT u.id, u.email, u.phone, u.created_at, u.is_active,
              cp.full_name, cp.loyalty_points,
              (SELECT COUNT(*) FROM bookings b WHERE b.customer_id = u.id) as total_bookings,
              (SELECT COUNT(*) FROM vehicles v WHERE v.customer_id = u.id) as total_vehicles
       FROM users u
       JOIN customer_profiles cp ON u.id = cp.user_id
       WHERE u.role = 'customer'
       ORDER BY u.created_at DESC`
    );
    return res.rows;
  }
}

