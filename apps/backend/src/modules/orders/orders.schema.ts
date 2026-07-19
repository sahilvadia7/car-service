import { z } from 'zod';

export const createOrderSchema = z.object({
  body: z.object({
    bookingId: z.number().int().optional(),
    bayId: z.number().int().optional(),
    assignedTechnicianId: z.number().int().optional(),
    odometerIn: z.number().int().nonnegative().optional(),
    notes: z.string().optional(),
  }),
});

export const updateOrderStatusSchema = z.object({
  body: z.object({
    status: z.enum(['pending', 'in_progress', 'inspection', 'awaiting_parts', 'quality_check', 'ready', 'completed', 'cancelled']),
    notes: z.string().optional(),
  }),
});

export const addServiceToOrderSchema = z.object({
  body: z.object({
    serviceId: z.number().int().nullable().optional(),
    finalPrice: z.number().nonnegative(),
    technicianNotes: z.string().optional(),
  }),
});

export const addPartToOrderSchema = z.object({
  body: z.object({
    partName: z.string().min(1),
    partNumber: z.string().optional(),
    quantity: z.number().int().positive(),
    unitCost: z.number().nonnegative(),
    markupPercent: z.number().nonnegative().optional(),
    finalPrice: z.number().nonnegative(),
  }),
});

export const setLabourChargeSchema = z.object({
  body: z.object({
    labourCharge: z.number().nonnegative(),
  }),
});
