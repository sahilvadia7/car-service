import { Router } from 'express';
import { VehiclesController } from './vehicles.controller';
import { validate } from '../../middleware/validate';
import { authenticate, authorize } from '../../middleware/auth';
import { createVehicleSchema } from './vehicles.schema';

const router = Router();
const vehiclesController = new VehiclesController();

router.use(authenticate);
router.use(authorize('customer', 'super_admin'));

router.post('/', validate(createVehicleSchema), vehiclesController.create.bind(vehiclesController));
router.get('/', vehiclesController.getAll.bind(vehiclesController));
router.get('/:id', vehiclesController.getById.bind(vehiclesController));

export default router;
