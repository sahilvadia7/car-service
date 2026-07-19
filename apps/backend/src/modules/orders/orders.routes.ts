import { Router } from 'express';
import { OrdersController } from './orders.controller';
import { validate } from '../../middleware/validate';
import { authenticate, authorize } from '../../middleware/auth';
import { createOrderSchema, updateOrderStatusSchema, addServiceToOrderSchema, addPartToOrderSchema, setLabourChargeSchema } from './orders.schema';

const router = Router();
const ordersController = new OrdersController();

router.use(authenticate);

// Staff routes
router.post('/', authorize('receptionist', 'manager', 'super_admin'), validate(createOrderSchema), ordersController.create.bind(ordersController));
router.get('/location', authorize('receptionist', 'manager', 'super_admin'), ordersController.getLocationOrders.bind(ordersController));

// Technician routes
router.get('/assigned', authorize('technician', 'super_admin'), ordersController.getMyAssignedOrders.bind(ordersController));

// Shared routes
router.get('/:id', authorize('receptionist', 'technician', 'manager', 'super_admin'), ordersController.getOrderDetail.bind(ordersController));
router.patch('/:id/status', authorize('receptionist', 'technician', 'manager', 'super_admin'), validate(updateOrderStatusSchema), ordersController.updateStatus.bind(ordersController));
router.post('/:id/services', authorize('technician', 'receptionist', 'manager', 'super_admin'), validate(addServiceToOrderSchema), ordersController.addService.bind(ordersController));
router.post('/:id/parts', authorize('technician', 'manager', 'super_admin'), validate(addPartToOrderSchema), ordersController.addPart.bind(ordersController));
router.patch('/:id/labour', authorize('manager', 'super_admin'), validate(setLabourChargeSchema), ordersController.setLabour.bind(ordersController));

export default router;

