import { Router } from 'express';
import { LabourController } from './labour.controller';
import { validate } from '../../middleware/validate';
import { authenticate, authorize } from '../../middleware/auth';
import { createLabourTierSchema, updateLabourTierSchema } from './labour.schema';

const router = Router();
const labourController = new LabourController();

router.use(authenticate);

// Readable by any staff role that reviews/bills a job
router.get('/', authorize('receptionist', 'technician', 'manager', 'super_admin'), labourController.getTiers.bind(labourController));

// Managed by admin only
router.post('/', authorize('super_admin'), validate(createLabourTierSchema), labourController.createTier.bind(labourController));
router.patch('/:id', authorize('super_admin'), validate(updateLabourTierSchema), labourController.updateTier.bind(labourController));
router.delete('/:id', authorize('super_admin'), labourController.deleteTier.bind(labourController));

export default router;
