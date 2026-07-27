import { z } from 'zod';

export const productFormSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  slug: z.string().min(1, 'Slug is required'),
  shortDescription: z.string().min(1, 'Short description is required'),
  description: z.string().min(1, 'Description is required'),
  price: z.number().min(0, 'Price must be 0 or greater'),
  compareAtPrice: z.union([z.number().min(0), z.literal('')]).optional(),
  stock: z.number().int().min(0, 'Stock must be 0 or greater'),
  categoryId: z.string().min(1, 'Category is required'),
  brandId: z.string().min(1, 'Brand is required'),
  status: z.enum(['active', 'draft', 'archived']),
  featured: z.boolean(),
});

export const couponFormSchema = z.object({
  code: z.string().min(1, 'Code is required').max(32),
  description: z.string().min(1, 'Description is required'),
  type: z.enum(['percentage', 'fixed']),
  value: z.number().min(0, 'Value must be 0 or greater'),
  minOrderAmount: z.union([z.number().min(0), z.literal('')]).optional(),
  startsAt: z.string().min(1, 'Start date is required'),
  endsAt: z.string().min(1, 'End date is required'),
  active: z.boolean(),
});

export const adminSettingsSchema = z.object({
  storeName: z.string().min(1, 'Store name is required'),
  supportEmail: z.email('Enter a valid email address'),
  currency: z.string().length(3, 'Use a 3-letter currency code'),
  taxRate: z.number().min(0).max(100, 'Tax rate cannot exceed 100%'),
  shippingFlatRate: z.number().min(0, 'Shipping rate must be 0 or greater'),
});

export type ProductFormValues = z.infer<typeof productFormSchema>;
export type CouponFormValues = z.infer<typeof couponFormSchema>;
export type AdminSettingsValues = z.infer<typeof adminSettingsSchema>;
