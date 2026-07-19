import { z } from 'zod';

export const createLabourTierSchema = z.object({
  body: z.object({
    label: z.string().min(1),
    rate: z.number().nonnegative(),
    isDefault: z.boolean().optional(),
    sortOrder: z.number().int().optional(),
  }),
});

export const updateLabourTierSchema = z.object({
  body: z.object({
    label: z.string().min(1).optional(),
    rate: z.number().nonnegative().optional(),
    isDefault: z.boolean().optional(),
    sortOrder: z.number().int().optional(),
  }),
});
