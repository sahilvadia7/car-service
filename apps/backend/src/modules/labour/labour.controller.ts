import { Response } from 'express';
import { AuthRequest } from '../../middleware/auth';
import { LabourService } from './labour.service';

const labourService = new LabourService();

export class LabourController {
  async getTiers(req: AuthRequest, res: Response) {
    try {
      const tiers = await labourService.getTiers();
      res.status(200).json(tiers);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  }

  async createTier(req: AuthRequest, res: Response) {
    try {
      const tier = await labourService.createTier(req.body);
      res.status(201).json(tier);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  }

  async updateTier(req: AuthRequest, res: Response) {
    try {
      const id = parseInt(req.params.id as string, 10);
      const tier = await labourService.updateTier(id, req.body);
      res.status(200).json(tier);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  }

  async deleteTier(req: AuthRequest, res: Response) {
    try {
      const id = parseInt(req.params.id as string, 10);
      const tier = await labourService.deleteTier(id);
      res.status(200).json(tier);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  }
}
