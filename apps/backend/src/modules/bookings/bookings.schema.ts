import { z } from 'zod';

const isNotPastDate = (dateStr: string) => {
  const today = new Date().toISOString().split('T')[0];
  return dateStr >= today;
};

export const createBookingSchema = z.object({
  body: z.object({
    vehicleId: z.number().int(),
    locationId: z.number().int(),
    preferredDate: z.string().refine(isNotPastDate, 'Preferred date cannot be in the past'), // YYYY-MM-DD
    preferredTimeSlot: z.string(), // HH:MM:SS
    notes: z.string().optional(),
    source: z.enum(['web', 'app', 'walk_in']).optional().default('web'),
  }),
});
