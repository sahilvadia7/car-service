import { Router } from 'express';
import { CustomersController } from './customers.controller';
import { authenticate } from '../../middleware/auth';

const router = Router();
const customersController = new CustomersController();

router.use(authenticate);

router.get('/profile', customersController.getProfile.bind(customersController));
router.get('/vehicles', customersController.getVehicles.bind(customersController));
router.get('/vehicles/:id', customersController.getVehicleDetail.bind(customersController));
router.post('/vehicles', customersController.addVehicle.bind(customersController));
router.get('/orders/active', customersController.getActiveOrders.bind(customersController));
router.get('/orders/history', customersController.getOrderHistory.bind(customersController));
router.get('/orders/:id', customersController.getOrderDetails.bind(customersController));

export default router;
