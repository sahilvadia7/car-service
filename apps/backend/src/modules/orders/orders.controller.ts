import { Response } from 'express';
import { AuthRequest } from '../../middleware/auth';
import { OrdersService } from './orders.service';
import { EmailService } from '../email/email.service';
import { pool } from '../../config/db';

const ordersService = new OrdersService();
const emailService = new EmailService();

export class OrdersController {
  async create(req: AuthRequest, res: Response) {
    try {
      const order = await ordersService.createOrder(req.body);
      res.status(201).json(order);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  }

  async getLocationOrders(req: AuthRequest, res: Response) {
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
          return res.status(403).json({ message: 'Forbidden: You cannot access orders for this location.' });
        }
      }

      const orders = await ordersService.getOrdersByLocation(locationId);
      res.status(200).json(orders);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  }

  async getMyAssignedOrders(req: AuthRequest, res: Response) {
    try {
      if (!req.user) throw new Error('Unauthorized');
      const orders = await ordersService.getOrdersByTechnician(req.user.id);
      res.status(200).json(orders);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  }

  async getOrderDetail(req: AuthRequest, res: Response) {
    try {
      if (!req.user) throw new Error('Unauthorized');
      const orderId = parseInt(req.params.id as string, 10);
      const order = await ordersService.getOrderDetail(orderId);

      // Verify customer or location ownership
      if (req.user.role === 'customer') {
        // Find booking related to this order to verify customer
        const bookingRes = await pool.query(
          'SELECT customer_id FROM bookings WHERE id = $1',
          [order.booking_id]
        );
        const bookingCustId = bookingRes.rows[0]?.customer_id;
        if (bookingCustId !== req.user.id) {
          return res.status(403).json({ message: 'Forbidden: You cannot access this order.' });
        }
      } else if (req.user.role !== 'super_admin') {
        // Non-super_admin staff check
        const bookingRes = await pool.query(
          'SELECT location_id FROM bookings WHERE id = $1',
          [order.booking_id]
        );
        const bookingLocId = bookingRes.rows[0]?.location_id;

        const staffRes = await pool.query(
          'SELECT workshop_location_id FROM staff_profiles WHERE user_id = $1',
          [req.user.id]
        );
        const assignedLocationId = staffRes.rows[0]?.workshop_location_id;
        if (assignedLocationId !== bookingLocId) {
          return res.status(403).json({ message: 'Forbidden: You cannot access orders for this location.' });
        }
      }

      res.status(200).json(order);
    } catch (error: any) {
      res.status(404).json({ message: error.message });
    }
  }

  async updateStatus(req: AuthRequest, res: Response) {
    try {
      if (!req.user) throw new Error('Unauthorized');
      const { status, notes } = req.body;

      // Only reception/manager/admin may complete a job — the manager's bill-review
      // step must always run before a vehicle is handed over to the customer.
      if (status === 'completed' && req.user.role === 'technician') {
        return res.status(403).json({ message: 'Forbidden: A manager must review the bill and approve handover before a job can be completed.' });
      }

      const order = await ordersService.updateOrderStatus(
        parseInt(req.params.id as string, 10), status, notes, req.user.id
      );

      // Emit real-time socket event
      try {
        const { getIO } = require('../../socket');
        const io = getIO();
        io.to(`order_${order.id}`).emit('status_updated', { orderId: order.id, status });
        io.emit('orders_updated'); // broadcast to all staff
      } catch (_) {}

      // ✉️ Status Update Email — send to customer
      if (order.booking_id) {
        pool.query(
          `SELECT COALESCE(u.email, b.guest_email) as email,
                  COALESCE(cp.full_name, b.guest_name) as full_name
           FROM bookings b
           LEFT JOIN users u ON b.customer_id = u.id
           LEFT JOIN customer_profiles cp ON b.customer_id = cp.user_id
           WHERE b.id = $1`,
          [order.booking_id]
        ).then(({ rows }) => {
          if (rows.length > 0 && rows[0].email) {
            emailService.sendStatusUpdateEmail(rows[0].email, rows[0].full_name || 'Customer', status, order.id).catch(() => {});
          }
        }).catch(() => {});
      }

      res.status(200).json(order);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  }

  async setLabour(req: AuthRequest, res: Response) {
    try {
      const order = await ordersService.setLabourCharge(
        parseInt(req.params.id as string, 10), req.body.labourCharge
      );
      res.status(200).json(order);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  }

  async addService(req: AuthRequest, res: Response) {
    try {
      const service = await ordersService.addServiceToOrder(parseInt(req.params.id as string, 10), req.body);
      res.status(201).json(service);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  }

  async addPart(req: AuthRequest, res: Response) {
    try {
      const part = await ordersService.addPartToOrder(parseInt(req.params.id as string, 10), req.body);
      res.status(201).json(part);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  }
}
