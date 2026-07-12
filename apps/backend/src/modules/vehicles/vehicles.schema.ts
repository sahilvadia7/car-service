import { z } from 'zod';

export const createVehicleSchema = z.object({
  body: z.object({
    make: z.string().min(1),
    model: z.string().min(1),
    year: z.number().int().min(1900).max(new Date().getFullYear() + 1),
    variant: z.string().optional(),
    fuel_type: z.string().optional(),
    transmission: z.string().optional(),
    color: z.string().optional(),
    license_plate: z.string().min(1),
    vin: z.string().optional(),
    current_odometer: z.number().int().nonnegative().optional(),
  }),
});
