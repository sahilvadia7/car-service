import { Request, Response } from 'express';
import { ServicesCatalogueService } from './services.service';

const servicesService = new ServicesCatalogueService();

export class ServicesController {
  async getCategories(req: Request, res: Response) {
    try {
      const categories = await servicesService.getCategories();
      res.status(200).json(categories);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  }

  async getServices(req: Request, res: Response) {
    try {
      if (req.query.categoryId) {
        const services = await servicesService.getServicesByCategory(parseInt(req.query.categoryId as string, 10));
        res.status(200).json(services);
      } else {
        const services = await servicesService.getServices();
        res.status(200).json(services);
      }
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  }
}
