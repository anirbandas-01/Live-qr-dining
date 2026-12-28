import {z} from 'zod';

export const createTableSchema = z.object({
    label: z.string().trim().min(1).max(30),
});