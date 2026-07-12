import { Request, Response } from 'express';
import { AuthRequest } from '../../middleware/auth';
import { BookingsService } from './bookings.service';
import { pool } from '../../config/db';

const bookingsService = new BookingsService();

export class BookingsController {
  // Public guest booking (no auth needed)
  async createGuest(req: Request, res: Response) {
    try {
      const booking = await bookingsService.createGuestBooking(req.body);
      res.status(201).json(booking);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  }

  // Authenticated booking (customer with vehicle)
  async create(req: AuthRequest, res: Response) {
    try {
      if (!req.user) throw new Error('Unauthorized');
      const booking = await bookingsService.createBooking(req.user.id, req.body);
      res.status(201).json(booking);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  }

  async getMyBookings(req: AuthRequest, res: Response) {
    try {
      if (!req.user) throw new Error('Unauthorized');
      const bookings = await bookingsService.getBookingsByCustomer(req.user.id);
      res.status(200).json(bookings);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  }

  async getLocationBookings(req: AuthRequest, res: Response) {
    try {
      if (!req.user) throw new Error('Unauthorized');
      const locationId = parseInt(req.query.locationId as string, 10);
      if (isNaN(locationId)) throw new Error('Invalid location ID');

      // Authorization Scoping Check
      if (req.user.role !== 'super_admin') {
        const staffRes = await pool.query(
          'SELECT workshop_location_id FROM staff_profiles WHERE user_id = $1',
          [req.user.id]
        );
        const assignedLocationId = staffRes.rows[0]?.workshop_location_id;
        if (assignedLocationId !== locationId) {
          return res.status(403).json({ message: 'Forbidden: You cannot access bookings for this location.' });
        }
      }

      const bookings = await bookingsService.getBookingsByLocation(locationId);
      res.status(200).json(bookings);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  }

  async updateStatus(req: AuthRequest, res: Response) {
    try {
      if (!req.user) throw new Error('Unauthorized');
      const bookingId = parseInt(req.params.id as string, 10);
      const { status } = req.body;

      // Get booking to verify location ownership
      const bookingRes = await pool.query('SELECT location_id, customer_id FROM bookings WHERE id = $1', [bookingId]);
      if (bookingRes.rows.length === 0) {
        return res.status(404).json({ message: 'Booking not found' });
      }
      const bookingLocId = bookingRes.rows[0].location_id;
      const customerId = bookingRes.rows[0].customer_id;

      if (req.user.role === 'customer' && req.user.id !== customerId) {
        return res.status(403).json({ message: 'Forbidden: You cannot modify this booking.' });
      }

      if (req.user.role !== 'super_admin' && req.user.role !== 'customer') {
        const staffRes = await pool.query(
          'SELECT workshop_location_id FROM staff_profiles WHERE user_id = $1',
          [req.user.id]
        );
        const assignedLocationId = staffRes.rows[0]?.workshop_location_id;
        if (assignedLocationId !== bookingLocId) {
          return res.status(403).json({ message: 'Forbidden: You cannot modify bookings for this location.' });
        }
      }

      const booking = await bookingsService.updateBookingStatus(bookingId, status);
      res.status(200).json(booking);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  }
}
