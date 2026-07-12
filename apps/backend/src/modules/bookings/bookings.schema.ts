import { z } from 'zod';

export const createBookingSchema = z.object({
  body: z.object({
    vehicleId: z.number().int(),
    locationId: z.number().int(),
    preferredDate: z.string(), // YYYY-MM-DD
    preferredTimeSlot: z.string(), // HH:MM:SS
    notes: z.string().optional(),
    source: z.enum(['web', 'app', 'walk_in']).optional().default('web'),
  }),
});
