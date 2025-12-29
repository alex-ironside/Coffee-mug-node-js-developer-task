import { z } from 'zod';

export const productSchema = z.object({
  name: z.string().min(1).max(50),
  description: z.string().min(1).max(50),
  price: z.number().positive(),
  stock: z.number().int().nonnegative(),
  category: z.string().min(1).max(50),
});

export type ProductInput = z.infer<typeof productSchema>;
