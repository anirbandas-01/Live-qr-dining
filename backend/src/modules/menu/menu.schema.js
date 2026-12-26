import { z } from 'zod';

export const idParamSchema = z.object({
    id: z.string().uuid(),
});

export const createCategorySchema = z.object({
    name: z.string().trim().min(1).max(50),
    sortOrder: z.number().int().min(0).default(0),
});

export const updateCategorySchema = z.object({
    name: z.string().trim().min(1).max(50),
    sortOrder: z.number().int().min(0),
})
.partial()
.refine((data) => Object.keys(data).length > 0, {
    message: 'Provide at least one field to update',
});