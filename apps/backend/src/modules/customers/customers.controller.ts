import { Response } from 'express';
import { AuthRequest } from '../../middleware/auth';
import { CustomersService } from './customers.service';

const customersService = new CustomersService();

export class CustomersController {
  async getProfile(req: AuthRequest, res: Response) {
    try {
      if (!req.user) throw new Error('Unauthorized');
      const profile = await customersService.getProfile(req.user.id);
      res.status(200).json(profile);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  }

  async updateProfile(req: AuthRequest, res: Response) {
    try {
      if (!req.user) throw new Error('Unauthorized');
      const profile = await customersService.updateProfile(req.user.id, req.body);
      res.status(200).json(profile);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  }

  async getVehicles(req: AuthRequest, res: Response) {
    try {
      if (!req.user) throw new Error('Unauthorized');
      const vehicles = await customersService.getVehicles(req.user.id);
      res.status(200).json(vehicles);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  }

  async getVehicleDetail(req: AuthRequest, res: Response) {
    try {
      if (!req.user) throw new Error('Unauthorized');
      const detail = await customersService.getVehicleDetail(
        parseInt(req.params.id as string, 10),
        req.user.id
      );
      res.status(200).json(detail);
    } catch (error: any) {
      res.status(404).json({ message: error.message });
    }
  }

  async addVehicle(req: AuthRequest, res: Response) {
    try {
      if (!req.user) throw new Error('Unauthorized');
      const vehicle = await customersService.addVehicle(req.user.id, req.body);
      res.status(201).json(vehicle);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  }

  async getActiveOrders(req: AuthRequest, res: Response) {
    try {
      if (!req.user) throw new Error('Unauthorized');
      const orders = await customersService.getActiveOrders(req.user.id);
      res.status(200).json(orders);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  }

  async getOrderHistory(req: AuthRequest, res: Response) {
    try {
      if (!req.user) throw new Error('Unauthorized');
      const orders = await customersService.getOrderHistory(req.user.id);
      res.status(200).json(orders);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  }

  async getOrderDetails(req: AuthRequest, res: Response) {
    try {
      if (!req.user) throw new Error('Unauthorized');
      const order = await customersService.getOrderDetails(
        parseInt(req.params.id as string, 10),
        req.user.id
      );
      res.status(200).json(order);
    } catch (error: any) {
      res.status(404).json({ message: error.message });
    }
  }

  async payOrder(req: AuthRequest, res: Response) {
    try {
      if (!req.user) throw new Error('Unauthorized');
      const order = await customersService.payOrder(
        parseInt(req.params.id as string, 10),
        req.user.id
      );
      res.status(200).json(order);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  }
}
