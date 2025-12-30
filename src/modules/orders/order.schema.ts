import { z } from 'zod';

export const orderItemSchema = z.object({
  productId: z.string().uuid(),
  quantity: z.number().int().positive(),
});

export const placeOrderSchema = z.object({
  customerId: z.string().uuid(),
  products: z.array(orderItemSchema).min(1),
});

export type PlaceOrderInput = z.infer<typeof placeOrderSchema>;
