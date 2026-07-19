import { pool } from '../../config/db';

export class OrdersService {
  async createOrder(data: any) {
    const { bookingId, bayId, assignedTechnicianId, odometerIn, fuelLevel, notes } = data;
    const res = await pool.query(
      `INSERT INTO service_orders (booking_id, bay_id, assigned_technician_id, odometer_in, fuel_level, notes, started_at)
       VALUES ($1, $2, $3, $4, $5, $6, NOW()) RETURNING *`,
      [bookingId, bayId, assignedTechnicianId, odometerIn, fuelLevel || '1/2', notes]
    );
    return res.rows[0];
  }

  async getOrdersByLocation(locationId: number) {
    const res = await pool.query(
      `SELECT so.*,
         COALESCE(v.make, b.guest_make) as car_make,
         COALESCE(v.model, b.guest_model) as car_model,
         COALESCE(v.year::text, b.guest_year::text) as car_year,
         COALESCE(v.license_plate, b.guest_license_plate) as car_plate,
         COALESCE(cp.full_name, b.guest_name) as customer_name,
         COALESCE(u.email, b.guest_email) as customer_email,
         sp.full_name as technician_name,
         l.name as location_name
       FROM service_orders so
       LEFT JOIN bookings b ON so.booking_id = b.id
       LEFT JOIN vehicles v ON b.vehicle_id = v.id
       LEFT JOIN customer_profiles cp ON b.customer_id = cp.user_id
       LEFT JOIN users u ON b.customer_id = u.id
       LEFT JOIN staff_profiles sp ON so.assigned_technician_id = sp.user_id
       LEFT JOIN workshop_locations l ON b.location_id = l.id
       WHERE b.location_id = $1 OR l.id = $1
       ORDER BY so.id DESC`,
      [locationId]
    );
    return res.rows;
  }

  async getOrdersByTechnician(technicianId: number) {
    const res = await pool.query(
      `SELECT so.*,
         COALESCE(v.make, b.guest_make) as car_make,
         COALESCE(v.model, b.guest_model) as car_model,
         COALESCE(v.year::text, b.guest_year::text) as car_year,
         COALESCE(v.license_plate, b.guest_license_plate) as car_plate,
         COALESCE(v.fuel_type, 'N/A') as fuel_type,
         COALESCE(v.color, '') as car_color,
         COALESCE(cp.full_name, b.guest_name) as customer_name,
         COALESCE(u.email, b.guest_email) as customer_email,
         COALESCE(u.phone, b.guest_phone) as customer_phone,
         l.name as location_name, l.address as location_address,
         b.preferred_date, b.preferred_time_slot, b.notes as booking_notes
       FROM service_orders so
       LEFT JOIN bookings b ON so.booking_id = b.id
       LEFT JOIN vehicles v ON b.vehicle_id = v.id
       LEFT JOIN customer_profiles cp ON b.customer_id = cp.user_id
       LEFT JOIN users u ON b.customer_id = u.id
       LEFT JOIN workshop_locations l ON b.location_id = l.id
       WHERE so.assigned_technician_id = $1
       ORDER BY
         CASE WHEN so.status NOT IN ('completed','cancelled') THEN 0 ELSE 1 END,
         so.id DESC`,
      [technicianId]
    );
    return res.rows;
  }

  async getOrderDetail(orderId: number) {
    const orderRes = await pool.query(
      `SELECT so.*,
         COALESCE(v.make, b.guest_make) as car_make,
         COALESCE(v.model, b.guest_model) as car_model,
         COALESCE(v.year::text, b.guest_year::text) as car_year,
         COALESCE(v.license_plate, b.guest_license_plate) as car_plate,
         COALESCE(v.fuel_type, 'N/A') as fuel_type,
         COALESCE(v.color, '') as car_color,
         v.vin,
         COALESCE(cp.full_name, b.guest_name) as customer_name,
         COALESCE(u.email, b.guest_email) as customer_email,
         COALESCE(u.phone, b.guest_phone) as customer_phone,
         l.name as location_name,
         sp.full_name as technician_name
       FROM service_orders so
       LEFT JOIN bookings b ON so.booking_id = b.id
       LEFT JOIN vehicles v ON b.vehicle_id = v.id
       LEFT JOIN customer_profiles cp ON b.customer_id = cp.user_id
       LEFT JOIN users u ON b.customer_id = u.id
       LEFT JOIN workshop_locations l ON b.location_id = l.id
       LEFT JOIN staff_profiles sp ON so.assigned_technician_id = sp.user_id
       WHERE so.id = $1`,
      [orderId]
    );
    if (orderRes.rows.length === 0) throw new Error('Order not found');

    const [servicesRes, partsRes, logsRes, availableServicesRes, invoicesRes] = await Promise.all([
      pool.query(
        `SELECT os.*, COALESCE(s.name, os.technician_notes, 'Custom Service') as service_name
         FROM order_services os
         LEFT JOIN services s ON os.service_id = s.id WHERE os.order_id = $1`,
        [orderId]
      ),
      pool.query(`SELECT * FROM order_parts WHERE order_id = $1`, [orderId]),
      pool.query(
        `SELECT jsl.*, sp.full_name as changed_by_name FROM job_status_logs jsl
         LEFT JOIN staff_profiles sp ON jsl.changed_by = sp.user_id
         WHERE jsl.order_id = $1 ORDER BY jsl.changed_at ASC`,
        [orderId]
      ),
      pool.query(`
        SELECT s.id, s.name, s.base_price, c.name as category 
        FROM services s 
        JOIN service_categories c ON s.category_id = c.id 
        WHERE s.is_active = true 
        ORDER BY c.name, s.name
      `),
      pool.query(`SELECT * FROM invoices WHERE order_id = $1 ORDER BY id DESC`, [orderId])
    ]);

    const servicesTotal = servicesRes.rows.reduce((sum: number, s: any) => sum + parseFloat(s.final_price || 0), 0);
    const partsTotal = partsRes.rows.reduce((sum: number, p: any) => sum + parseFloat(p.final_price || 0), 0);

    return {
      ...orderRes.rows[0],
      services: servicesRes.rows,
      parts: partsRes.rows,
      logs: logsRes.rows,
      availableServices: availableServicesRes.rows,
      invoices: invoicesRes.rows,
      servicesTotal,
      partsTotal,
      grandTotal: servicesTotal + partsTotal,
      has_open_recall: false,
    };
  }

  async updateOrderStatus(id: number, status: string, notes: string | undefined, userId: number) {
    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      const updateQuery = status === 'completed'
        ? `UPDATE service_orders SET status = $1, completed_at = NOW() WHERE id = $2 RETURNING *`
        : `UPDATE service_orders SET status = $1 WHERE id = $2 RETURNING *`;

      const res = await client.query(updateQuery, [status, id]);
      if (res.rows.length === 0) throw new Error('Order not found');
      const order = res.rows[0];

      // If completing the order, also mark the associated booking as completed
      if (status === 'completed' && order.booking_id) {
        await client.query(
          `UPDATE bookings SET status = 'completed' WHERE id = $1`,
          [order.booking_id]
        );
      }

      await client.query(
        `INSERT INTO job_status_logs (order_id, status, changed_by, notes) VALUES ($1, $2, $3, $4)`,
        [id, status, userId, notes || null]
      );

      await client.query('COMMIT');
      return order;
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }
  }

  async setLabourCharge(orderId: number, labourCharge: number) {
    const res = await pool.query(
      `UPDATE service_orders SET labour_charge = $1 WHERE id = $2 RETURNING *`,
      [labourCharge, orderId]
    );
    if (res.rows.length === 0) throw new Error('Order not found');
    return res.rows[0];
  }

  async addServiceToOrder(orderId: number, data: any) {
    const { serviceId, finalPrice, technicianNotes } = data;
    // serviceId can be null when manager adds a freeform line item
    const res = await pool.query(
      `INSERT INTO order_services (order_id, service_id, final_price, technician_notes)
       VALUES ($1, $2, $3, $4) RETURNING *`,
      [orderId, serviceId || null, finalPrice, technicianNotes || null]
    );
    return res.rows[0];
  }

  async addPartToOrder(orderId: number, data: any) {
    const { partName, partNumber, quantity, unitCost, markupPercent, finalPrice, approvalStatus } = data;
    const res = await pool.query(
      `INSERT INTO order_parts (order_id, part_name, part_number, quantity, unit_cost, markup_percent, final_price, approval_status)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING *`,
      [orderId, partName, partNumber, quantity, unitCost, markupPercent || 0, finalPrice, approvalStatus || 'approved']
    );
    return res.rows[0];
  }

  async generateInvoice(orderId: number) {
    const order = await this.getOrderDetail(orderId);
    const subTotal = order.grandTotal;
    const cgst = subTotal * 0.09;
    const sgst = subTotal * 0.09;
    const totalAmount = subTotal + cgst + sgst;
    
    const existingCount = order.invoices?.length || 0;
    const invoiceNumber = `INV-${new Date().getFullYear()}-${orderId.toString().padStart(4, '0')}${existingCount > 0 ? `-R${existingCount}` : ''}`;

    const res = await pool.query(
      `INSERT INTO invoices (order_id, invoice_number, sub_total, cgst, sgst, total_amount, version_suffix)
       VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *`,
      [orderId, invoiceNumber, subTotal, cgst, sgst, totalAmount, existingCount]
    );
    return res.rows[0];
  }
}
