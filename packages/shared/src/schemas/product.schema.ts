import { z } from "zod";

export const productSchema = z.object({
  id: z.string(),
  title: z.string(),
  url: z.string().url(),
  currentPrice: z.number().nonnegative(),
  currency: z.string().length(3),
});

export type ProductSchema = z.infer<typeof productSchema>;
