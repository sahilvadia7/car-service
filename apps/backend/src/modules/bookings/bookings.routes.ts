import { Router } from 'express';
import { BookingsController } from './bookings.controller';
import { validate } from '../../middleware/validate';
import { authenticate, authorize } from '../../middleware/auth';
import { createBookingSchema } from './bookings.schema';

const router = Router();
const bookingsController = new BookingsController();

// Public guest booking route (no auth required)
router.post('/guest', bookingsController.createGuest.bind(bookingsController));

router.use(authenticate);

// Customer routes
router.post('/', authorize('customer', 'super_admin'), validate(createBookingSchema), bookingsController.create.bind(bookingsController));
router.get('/me', authorize('customer', 'super_admin'), bookingsController.getMyBookings.bind(bookingsController));

// Staff routes
router.get('/location', authorize('receptionist', 'manager', 'super_admin'), bookingsController.getLocationBookings.bind(bookingsController));
router.patch('/:id/status', authorize('receptionist', 'manager', 'super_admin'), bookingsController.updateStatus.bind(bookingsController));

export default router;
