import { Router } from 'express';
import { StaffController } from './staff.controller';
import { authenticate, authorize } from '../../middleware/auth';

const router = Router();
const staffController = new StaffController();

router.use(authenticate);
router.use(authorize('receptionist', 'manager', 'super_admin'));

router.get('/technicians', staffController.getTechnicians.bind(staffController));
router.get('/bays', staffController.getBays.bind(staffController));

export default router;
