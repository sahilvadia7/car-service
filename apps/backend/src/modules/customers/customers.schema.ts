import { z } from 'zod';

const currentYear = new Date().getFullYear();

export const addVehicleSchema = z.object({
  body: z.object({
    make: z.string().min(1, 'Make is required'),
    model: z.string().min(1, 'Model is required'),
    year: z.number().int().min(1980, 'Year must be 1980 or later').max(currentYear + 1, `Year cannot be later than ${currentYear + 1}`),
    licensePlate: z.string().trim().min(2, 'License plate is required').max(20, 'License plate is too long')
      .regex(/^[A-Za-z0-9- ]+$/, 'License plate can only contain letters, numbers, spaces and hyphens'),
    vin: z.string().optional(),
    fuelType: z.enum(['petrol', 'diesel', 'electric', 'hybrid', 'cng']).optional(),
    color: z.string().optional(),
    transmission: z.string().optional(),
  }),
});

export const updateProfileSchema = z.object({
  body: z.object({
    fullName: z.string().min(2, 'Full name is required').optional(),
    phone: z.string().trim().regex(/^[0-9+\-() ]{7,20}$/, 'Enter a valid phone number').optional().or(z.literal('')),
    address: z.string().max(300).optional(),
  }),
});
