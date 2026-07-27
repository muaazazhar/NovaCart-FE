import { z } from 'zod';

const cardFields = {
  cardNumber: z
    .string()
    .min(1, 'Card number is required')
    .regex(/^[\d\s]{13,19}$/, 'Enter a valid card number'),
  cardExpiry: z
    .string()
    .min(1, 'Expiry is required')
    .regex(/^(0[1-9]|1[0-2])\/\d{2}$/, 'Use MM/YY format'),
  cardCvc: z
    .string()
    .min(3, 'CVC is required')
    .max(4, 'CVC is too long')
    .regex(/^\d{3,4}$/, 'Enter a valid CVC'),
  cardName: z.string().min(1, 'Name on card is required'),
};

export const checkoutSchema = z
  .object({
    firstName: z.string().min(1, 'First name is required'),
    lastName: z.string().min(1, 'Last name is required'),
    email: z.email('Enter a valid email address'),
    phone: z.string().min(7, 'Enter a valid phone number'),
    line1: z.string().min(1, 'Address line is required'),
    line2: z.string().optional(),
    city: z.string().min(1, 'City is required'),
    state: z.string().min(1, 'State is required'),
    postalCode: z.string().min(3, 'Postal code is required'),
    country: z.string().min(1, 'Country is required'),
    paymentMethod: z.enum(['card', 'paypal', 'apple_pay']),
    couponCode: z.string().optional(),
    ...cardFields,
  })
  .superRefine((data, ctx) => {
    if (data.paymentMethod !== 'card') return;

    const requiredCardFields: Array<keyof typeof cardFields> = [
      'cardNumber',
      'cardExpiry',
      'cardCvc',
      'cardName',
    ];

    requiredCardFields.forEach((field) => {
      if (!data[field]?.trim()) {
        ctx.addIssue({
          code: 'custom',
          message: 'Required for card payments',
          path: [field],
        });
      }
    });
  });

export type CheckoutFormValues = z.infer<typeof checkoutSchema>;
