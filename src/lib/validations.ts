import { z } from "zod";

export const productSchema = z.object({
  name: z.string().min(3, "Name must be at least 3 characters").max(100, "Name must be less than 100 characters"),
  description: z.string().optional(),
  price: z.number().positive("Price must be a positive number"),
  promoPrice: z.number().positive("Promo price must be positive").optional().nullable(),
  cashbackAmount: z.number().nonnegative("Cashback cannot be negative").optional().nullable(),
  stock: z.number().int().nonnegative("Stock cannot be negative"),
  categoryId: z.string().min(1, "Category is required"),
  imageUrl: z.string().optional().or(z.literal("")),
  isArchived: z.boolean().optional(),
});

export const categorySchema = z.object({
  name: z.string().min(3, "Name must be at least 3 characters").max(50),
  description: z.string().optional(),
  imageUrl: z.string().url("Must be a valid URL").optional().or(z.literal("")),
  colorCode: z.string().regex(/^#[0-9a-fA-F]{6}$/i, "Must be a valid hex color code").optional().or(z.literal("")),
  isFeatured: z.boolean().optional(),
});

export const registerSchema = z.object({
  name: z.string().min(3, "Name must be at least 3 characters"),
  email: z.string().email("Must be a valid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});
