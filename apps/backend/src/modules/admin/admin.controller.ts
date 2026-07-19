import { Response } from 'express';
import { AuthRequest } from '../../middleware/auth';
import { AdminService } from './admin.service';

const adminService = new AdminService();

export class AdminController {
  async getStats(req: AuthRequest, res: Response) {
    try {
      const stats = await adminService.getStats();
      res.status(200).json(stats);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  }

  async getEmployees(req: AuthRequest, res: Response) {
    try {
      const employees = await adminService.getEmployees();
      res.status(200).json(employees);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  }

  async onboardEmployee(req: AuthRequest, res: Response) {
    try {
      const result = await adminService.onboardEmployee(req.body);
      res.status(201).json(result);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  }

  async updateEmployee(req: AuthRequest, res: Response) {
    try {
      const id = parseInt(req.params.id as string, 10);
      const result = await adminService.updateEmployee(id, req.body);
      res.status(200).json(result);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  }

  async getLocations(req: AuthRequest, res: Response) {
    try {
      const locations = await adminService.getLocations();
      res.status(200).json(locations);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  }

  async createLocation(req: AuthRequest, res: Response) {
    try {
      const result = await adminService.createLocation(req.body);
      res.status(201).json(result);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  }

  async updateLocation(req: AuthRequest, res: Response) {
    try {
      const id = parseInt(req.params.id as string, 10);
      const result = await adminService.updateLocation(id, req.body);
      res.status(200).json(result);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  }

  async getBookings(req: AuthRequest, res: Response) {
    try {
      const bookings = await adminService.getAllBookings();
      res.status(200).json(bookings);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  }

  async getOrders(req: AuthRequest, res: Response) {
    try {
      const orders = await adminService.getAllOrders();
      res.status(200).json(orders);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  }

  async getOrderDetail(req: AuthRequest, res: Response) {
    try {
      const id = parseInt(req.params.id as string, 10);
      const order = await adminService.getOrderDetail(id);
      res.status(200).json(order);
    } catch (error: any) {
      res.status(404).json({ message: error.message });
    }
  }

  async getCustomers(req: AuthRequest, res: Response) {
    try {
      const customers = await adminService.getAllCustomers();
      res.status(200).json(customers);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  }
}
