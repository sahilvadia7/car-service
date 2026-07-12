import { Response } from 'express';
import { AuthRequest } from '../../middleware/auth';
import { VehiclesService } from './vehicles.service';

const vehiclesService = new VehiclesService();

export class VehiclesController {
  async create(req: AuthRequest, res: Response) {
    try {
      if (!req.user) throw new Error('Unauthorized');
      const vehicle = await vehiclesService.createVehicle(req.user.id, req.body);
      res.status(201).json(vehicle);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  }

  async getAll(req: AuthRequest, res: Response) {
    try {
      if (!req.user) throw new Error('Unauthorized');
      const vehicles = await vehiclesService.getVehicles(req.user.id);
      res.status(200).json(vehicles);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  }

  async getById(req: AuthRequest, res: Response) {
    try {
      if (!req.user) throw new Error('Unauthorized');
      const vehicle = await vehiclesService.getVehicleById(parseInt(req.params.id as string, 10), req.user.id);
      res.status(200).json(vehicle);
    } catch (error: any) {
      res.status(404).json({ message: error.message });
    }
  }
}
