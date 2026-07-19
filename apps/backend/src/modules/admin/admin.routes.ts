import { Router } from 'express';
import { AdminController } from './admin.controller';
import { authenticate, authorize } from '../../middleware/auth';

const router = Router();
const adminController = new AdminController();

router.use(authenticate, authorize('super_admin'));

router.get('/stats', adminController.getStats.bind(adminController));
router.get('/employees', adminController.getEmployees.bind(adminController));
router.post('/employees', adminController.onboardEmployee.bind(adminController));
router.patch('/employees/:id', adminController.updateEmployee.bind(adminController));
router.get('/locations', adminController.getLocations.bind(adminController));
router.post('/locations', adminController.createLocation.bind(adminController));
router.patch('/locations/:id', adminController.updateLocation.bind(adminController));

router.get('/bookings', adminController.getBookings.bind(adminController));
router.get('/orders', adminController.getOrders.bind(adminController));
router.get('/orders/:id', adminController.getOrderDetail.bind(adminController));
router.get('/customers', adminController.getCustomers.bind(adminController));

export default router;
