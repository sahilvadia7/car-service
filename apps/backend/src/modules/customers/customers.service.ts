import { pool } from '../../config/db';

export class CustomersService {
  async getProfile(userId: number) {
    const profileRes = await pool.query(
      `SELECT u.id, u.email, u.phone, u.role, u.created_at,
              cp.full_name, cp.address, cp.loyalty_points
       FROM users u
       LEFT JOIN customer_profiles cp ON u.id = cp.user_id
       WHERE u.id = $1`,
      [userId]
    );
    if (profileRes.rows.length === 0) throw new Error('Profile not found');
    return profileRes.rows[0];
  }

  async updateProfile(userId: number, data: any) {
    const { fullName, phone, address } = data;

    if (phone !== undefined) {
      await pool.query(`UPDATE users SET phone = $1 WHERE id = $2`, [phone || null, userId]);
    }

    const updates: string[] = [];
    const values: any[] = [];
    let idx = 1;
    if (fullName !== undefined) { updates.push(`full_name = $${idx++}`); values.push(fullName); }
    if (address !== undefined) { updates.push(`address = $${idx++}`); values.push(address); }

    if (updates.length > 0) {
      values.push(userId);
      await pool.query(`UPDATE customer_profiles SET ${updates.join(', ')} WHERE user_id = $${idx}`, values);
    }

    return this.getProfile(userId);
  }

  async getVehicles(userId: number) {
    const res = await pool.query(
      `SELECT v.*,
              (SELECT MAX(so.completed_at)
               FROM service_orders so
               JOIN bookings b ON so.booking_id = b.id
               WHERE b.vehicle_id = v.id AND so.status = 'completed') as last_service_date,
              (SELECT COUNT(*)
               FROM service_orders so
               JOIN bookings b ON so.booking_id = b.id
               WHERE b.vehicle_id = v.id) as total_services,
              (SELECT SUM(os.final_price)
               FROM order_services os
               JOIN service_orders so ON os.order_id = so.id
               JOIN bookings b ON so.booking_id = b.id
               WHERE b.vehicle_id = v.id AND so.status = 'completed') as total_spent
       FROM vehicles v
       WHERE v.customer_id = $1
       ORDER BY v.created_at DESC`,
      [userId]
    );
    return res.rows;
  }

  async getVehicleDetail(vehicleId: number, userId: number) {
    // Verify ownership
    const vehicleRes = await pool.query(
      `SELECT v.* FROM vehicles v WHERE v.id = $1 AND v.customer_id = $2`,
      [vehicleId, userId]
    );
    if (vehicleRes.rows.length === 0) throw new Error('Vehicle not found');
    const vehicle = vehicleRes.rows[0];

    // All service orders for this vehicle
    const ordersRes = await pool.query(
      `SELECT
         so.id, so.status, so.started_at, so.completed_at, so.notes,
         l.name as location_name,
         sp.full_name as technician_name,
         b.preferred_date, b.preferred_time_slot,
         (SELECT COALESCE(SUM(os2.final_price), 0)
          FROM order_services os2 WHERE os2.order_id = so.id) as services_cost,
         (SELECT COALESCE(SUM(op.final_price), 0)
          FROM order_parts op WHERE op.order_id = so.id) as parts_cost
       FROM service_orders so
       JOIN bookings b ON so.booking_id = b.id
       LEFT JOIN workshop_locations l ON b.location_id = l.id
       LEFT JOIN staff_profiles sp ON so.assigned_technician_id = sp.user_id
       WHERE b.vehicle_id = $1
       ORDER BY so.id DESC`,
      [vehicleId]
    );

    // Services done per order
    const serviceItemsRes = await pool.query(
      `SELECT os.order_id, COALESCE(s.name, os.technician_notes, 'Custom Service') as service_name, s.description, os.final_price, os.technician_notes
       FROM order_services os
       LEFT JOIN services s ON os.service_id = s.id
       JOIN service_orders so ON os.order_id = so.id
       JOIN bookings b ON so.booking_id = b.id
       WHERE b.vehicle_id = $1`,
      [vehicleId]
    );

    // Parts used per order
    const partsRes = await pool.query(
      `SELECT op.order_id, op.part_name, op.quantity, op.final_price
       FROM order_parts op
       JOIN service_orders so ON op.order_id = so.id
       JOIN bookings b ON so.booking_id = b.id
       WHERE b.vehicle_id = $1`,
      [vehicleId]
    );

    // Group services and parts by order_id
    const servicesByOrder: Record<number, any[]> = {};
    serviceItemsRes.rows.forEach((row) => {
      if (!servicesByOrder[row.order_id]) servicesByOrder[row.order_id] = [];
      servicesByOrder[row.order_id].push(row);
    });

    const partsByOrder: Record<number, any[]> = {};
    partsRes.rows.forEach((row) => {
      if (!partsByOrder[row.order_id]) partsByOrder[row.order_id] = [];
      partsByOrder[row.order_id].push(row);
    });

    const orders = ordersRes.rows.map((o) => ({
      ...o,
      services: servicesByOrder[o.id] || [],
      parts: partsByOrder[o.id] || [],
      total: parseFloat(o.services_cost) + parseFloat(o.parts_cost),
    }));

    const totalSpent = orders.reduce((sum, o) => sum + o.total, 0);
    const completedOrders = orders.filter((o) => o.status === 'completed');
    const activeOrder = orders.find((o) => !['completed', 'cancelled'].includes(o.status));

    return { vehicle, orders, totalSpent, totalServices: completedOrders.length, activeOrder };
  }

  async addVehicle(userId: number, data: any) {
    const { make, model, year, licensePlate, vin, fuelType, color, transmission, mileage } = data;
    try {
      const res = await pool.query(
        `INSERT INTO vehicles (customer_id, make, model, year, license_plate, vin, fuel_type, color, transmission)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) RETURNING *`,
        [userId, make, model, year, licensePlate, vin || null, fuelType || null, color || null, transmission || null]
      );
      return res.rows[0];
    } catch (err: any) {
      if (err.code === '23505') {
        throw new Error('This license plate is already registered. Please check the number and try again.');
      }
      throw err;
    }
  }

  async getActiveOrders(userId: number) {
    const res = await pool.query(
      `SELECT
         so.id, so.status, so.started_at, so.completed_at, so.notes, so.labour_charge,
         b.guest_name, b.guest_make, b.guest_model, b.guest_license_plate, b.guest_email,
         v.make as vehicle_make, v.model as vehicle_model, v.license_plate, v.year,
         COALESCE(v.make, b.guest_make) as car_make,
         COALESCE(v.model, b.guest_model) as car_model,
         COALESCE(v.license_plate, b.guest_license_plate) as car_plate,
         l.name as location_name,
         sp.full_name as technician_name,
         (SELECT COALESCE(SUM(os.final_price), 0) FROM order_services os WHERE os.order_id = so.id) as services_total,
         (SELECT COALESCE(SUM(op.final_price), 0) FROM order_parts op WHERE op.order_id = so.id) as parts_total
       FROM service_orders so
       LEFT JOIN bookings b ON so.booking_id = b.id
       LEFT JOIN vehicles v ON b.vehicle_id = v.id
       LEFT JOIN workshop_locations l ON b.location_id = l.id
       LEFT JOIN staff_profiles sp ON so.assigned_technician_id = sp.user_id
       WHERE (b.customer_id = $1 OR b.guest_email = (SELECT email FROM users WHERE id = $1))
         AND so.status NOT IN ('completed', 'cancelled')
       ORDER BY so.id DESC`,
      [userId]
    );
    return res.rows;
  }

  async getOrderHistory(userId: number) {
    const res = await pool.query(
      `SELECT
         so.id, so.status, so.started_at, so.completed_at, so.labour_charge,
         so.payment_status, so.paid_at,
         COALESCE(v.make, b.guest_make) as car_make,
         COALESCE(v.model, b.guest_model) as car_model,
         COALESCE(v.license_plate, b.guest_license_plate) as car_plate,
         l.name as location_name,
         (SELECT COALESCE(SUM(os.final_price), 0) FROM order_services os WHERE os.order_id = so.id) +
         (SELECT COALESCE(SUM(op.final_price), 0) FROM order_parts op WHERE op.order_id = so.id) +
         COALESCE(so.labour_charge, 0) as total_cost
       FROM service_orders so
       LEFT JOIN bookings b ON so.booking_id = b.id
       LEFT JOIN vehicles v ON b.vehicle_id = v.id
       LEFT JOIN workshop_locations l ON b.location_id = l.id
       WHERE b.customer_id = $1 AND so.status = 'completed'
       ORDER BY so.completed_at DESC
       LIMIT 20`,
      [userId]
    );
    return res.rows;
  }

  async getOrderDetails(orderId: number, userId: number) {
    const orderRes = await pool.query(
      `SELECT
         so.*,
         COALESCE(v.make, b.guest_make) as car_make,
         COALESCE(v.model, b.guest_model) as car_model,
         COALESCE(v.year::text, b.guest_year::text) as car_year,
         COALESCE(v.license_plate, b.guest_license_plate) as car_plate,
         COALESCE(cp.full_name, b.guest_name) as customer_name,
         COALESCE(u.phone, b.guest_phone) as customer_phone,
         l.name as location_name, l.address as location_address,
         sp.full_name as technician_name
       FROM service_orders so
       LEFT JOIN bookings b ON so.booking_id = b.id
       LEFT JOIN vehicles v ON b.vehicle_id = v.id
       LEFT JOIN customer_profiles cp ON b.customer_id = cp.user_id
       LEFT JOIN users u ON b.customer_id = u.id
       LEFT JOIN workshop_locations l ON b.location_id = l.id
       LEFT JOIN staff_profiles sp ON so.assigned_technician_id = sp.user_id
       WHERE so.id = $1 AND (b.customer_id = $2 OR b.guest_email = (SELECT email FROM users WHERE id = $2))`,
      [orderId, userId]
    );
    if (orderRes.rows.length === 0) throw new Error('Order not found');

    const servicesRes = await pool.query(
      `SELECT os.*, COALESCE(s.name, os.technician_notes, 'Custom Service') as service_name, s.description FROM order_services os
       LEFT JOIN services s ON os.service_id = s.id
       WHERE os.order_id = $1`,
      [orderId]
    );

    const partsRes = await pool.query(`SELECT * FROM order_parts WHERE order_id = $1`, [orderId]);

    const logsRes = await pool.query(
      `SELECT jsl.*, sp.full_name as changed_by_name FROM job_status_logs jsl
       LEFT JOIN staff_profiles sp ON jsl.changed_by = sp.user_id
       WHERE jsl.order_id = $1 ORDER BY jsl.changed_at ASC`,
      [orderId]
    );

    return {
      ...orderRes.rows[0],
      services: servicesRes.rows,
      parts: partsRes.rows,
      logs: logsRes.rows,
    };
  }

  async payOrder(orderId: number, userId: number) {
    const ownerRes = await pool.query(
      `SELECT so.id, so.status, so.payment_status FROM service_orders so
       JOIN bookings b ON so.booking_id = b.id
       WHERE so.id = $1 AND (b.customer_id = $2 OR b.guest_email = (SELECT email FROM users WHERE id = $2))`,
      [orderId, userId]
    );
    if (ownerRes.rows.length === 0) throw new Error('Order not found');
    const order = ownerRes.rows[0];
    if (order.status !== 'completed') throw new Error('This job is not ready for payment yet.');
    if (order.payment_status === 'paid') throw new Error('This bill has already been paid.');

    const res = await pool.query(
      `UPDATE service_orders SET payment_status = 'paid', paid_at = NOW() WHERE id = $1 RETURNING *`,
      [orderId]
    );
    return res.rows[0];
  }
}
