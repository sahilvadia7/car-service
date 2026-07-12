import { Response } from 'express';
import { AuthRequest } from '../../middleware/auth';
import { StaffService } from './staff.service';

const staffService = new StaffService();

export class StaffController {
  async getTechnicians(req: AuthRequest, res: Response) {
    try {
      const locationId = parseInt(req.query.locationId as string, 10);
      if (isNaN(locationId)) throw new Error('Location ID required');
      const techs = await staffService.getTechniciansByLocation(locationId);
      res.status(200).json(techs);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  }

  async getBays(req: AuthRequest, res: Response) {
    try {
      const locationId = parseInt(req.query.locationId as string, 10);
      if (isNaN(locationId)) throw new Error('Location ID required');
      const bays = await staffService.getWorkshopBays(locationId);
      res.status(200).json(bays);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  }
}
