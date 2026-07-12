import { Router } from 'express';
import { ServicesController } from './services.controller';

const router = Router();
const servicesController = new ServicesController();

// Public routes for viewing catalogue
router.get('/categories', servicesController.getCategories.bind(servicesController));
router.get('/', servicesController.getServices.bind(servicesController));

export default router;
