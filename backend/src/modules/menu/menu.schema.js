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


export const createItemSchema = z.object({
    categoryId: z.string().uuid(),
    name: z.string().trim().min(1).max(100),
    pricePaise: z.number().int().min(0).max(10000000),
    isVeg: z.boolean().default(true),
    isAvailable: z.boolean().default(true),
    imageUrl: z.string().url().nullable().optional(),
});

export const updateItemSchema = z.object({
    categoryId: z.string().uuid(),
    name: z.string().trim().min(1).max(100),
    pricePaise: z.number().int().min(0).max(10000000),
    isVeg: z.boolean(),
    isAvailable: z.boolean(),
    imageUrl: z.string().url().nullable(),
})
.partial()
.refine((data) => Object.keys(data).length > 0, {
    message: 'Provide at least one field to update'
});

export const listItemsQuerySchema = z.object({
    categoryId: z.string().uuid().optional(),
});