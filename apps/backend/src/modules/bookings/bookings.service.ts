import { pool } from '../../config/db';
import { EmailService } from '../email/email.service';

const emailService = new EmailService();

export class BookingsService {
  // ── Guest booking (no auth) ─────────────────────────────────
  async createGuestBooking(data: any) {
    const {
      locationId, customerName, customerEmail, customerPhone,
      make, model, year, licensePlate, preferredTimeSlot, notes
    } = data;

    const parsedYear = year && !isNaN(parseInt(year, 10)) ? parseInt(year, 10) : null;
    const parts = (preferredTimeSlot || '').split(' ');
    const preferredDate = parts[0] || new Date().toISOString().split('T')[0];
    const preferredTime = parts[1] || '10:00:00';

    const res = await pool.query(
      `INSERT INTO bookings (location_id, guest_name, guest_email, guest_phone, guest_make, guest_model,
        guest_year, guest_license_plate, preferred_date, preferred_time_slot, notes, source)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, 'web') RETURNING *`,
      [locationId, customerName, customerEmail, customerPhone, make, model, parsedYear, licensePlate, preferredDate, preferredTime, notes || null]
    );
    const booking = res.rows[0];

    // Fetch location name for email
    const locRes = await pool.query('SELECT name FROM workshop_locations WHERE id = $1', [locationId]);
    const locationName = locRes.rows[0]?.name;

    // ✉️ Booking Confirmation Email — Guest
    emailService.sendBookingConfirmationEmail(customerEmail, customerName, {
      make, model, licensePlate,
      preferredTimeSlot: preferredTimeSlot || `${new Date().toDateString()} 10:00`,
      locationName
    }).catch(() => {});

    return booking;
  }

  // ── Authenticated booking (customer with existing vehicle) ──
  async createBooking(customerId: number, data: any) {
    const { vehicleId, locationId, preferredDate, preferredTimeSlot, notes, source } = data;

    // Fetch customer name + email + vehicle details for confirmation email
    const [profileRes, vehicleRes] = await Promise.all([
      pool.query(
        `SELECT u.email, cp.full_name FROM users u
         LEFT JOIN customer_profiles cp ON u.id = cp.user_id
         WHERE u.id = $1`,
        [customerId]
      ),
      pool.query(`SELECT make, model, license_plate FROM vehicles WHERE id = $1`, [vehicleId]),
    ]);

    const res = await pool.query(
      `INSERT INTO bookings (customer_id, vehicle_id, location_id, preferred_date, preferred_time_slot, notes, source)
       VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *`,
      [customerId, vehicleId, locationId, preferredDate, preferredTimeSlot, notes, source || 'web']
    );
    const booking = res.rows[0];

    // ✉️ Booking Confirmation Email — Authenticated Customer
    if (profileRes.rows.length > 0 && vehicleRes.rows.length > 0) {
      const { email, full_name } = profileRes.rows[0];
      const { make, model, license_plate } = vehicleRes.rows[0];
      
      const locRes = await pool.query('SELECT name FROM workshop_locations WHERE id = $1', [locationId]);
      const locationName = locRes.rows[0]?.name;

      if (email) {
        emailService.sendBookingConfirmationEmail(email, full_name || email, {
          make, model, licensePlate: license_plate,
          preferredTimeSlot: `${preferredDate} ${preferredTimeSlot}`,
          locationName
        }).catch(() => {});
      }
    }

    return booking;
  }

  async getBookingsByCustomer(customerId: number) {
    const res = await pool.query(
      `SELECT b.*, v.make, v.model, v.license_plate, l.name as location_name
       FROM bookings b
       LEFT JOIN vehicles v ON b.vehicle_id = v.id
       JOIN workshop_locations l ON b.location_id = l.id
       WHERE b.customer_id = $1 ORDER BY b.created_at DESC`,
      [customerId]
    );
    return res.rows;
  }

  async getBookingsByLocation(locationId: number) {
    const res = await pool.query(
      `SELECT b.*,
        COALESCE(v.make, b.guest_make) as make,
        COALESCE(v.model, b.guest_model) as model,
        COALESCE(v.license_plate, b.guest_license_plate) as license_plate,
        COALESCE(cp.full_name, b.guest_name) as customer_name,
        COALESCE(u.email, b.guest_email) as customer_email
       FROM bookings b
       LEFT JOIN vehicles v ON b.vehicle_id = v.id
       LEFT JOIN customer_profiles cp ON b.customer_id = cp.user_id
       LEFT JOIN users u ON b.customer_id = u.id
       WHERE b.location_id = $1 ORDER BY b.created_at DESC`,
      [locationId]
    );
    return res.rows;
  }

  async updateBookingStatus(id: number, status: string) {
    const res = await pool.query(
      `UPDATE bookings SET status = $1 WHERE id = $2 RETURNING *`,
      [status, id]
    );
    if (res.rows.length === 0) throw new Error('Booking not found');
    return res.rows[0];
  }
}
