import { z } from 'zod';

const emptyToNull = (value: string) => value || null;

export const createCustomerSchema = z.object({
  name: z.string().trim().min(1).max(80),
  company: z.string().trim().max(80).default('').transform(emptyToNull),
  email: z
    .union([z.literal(''), z.email().max(254)])
    .default('')
    .transform(emptyToNull),
});

export type CreateCustomer = z.infer<typeof createCustomerSchema>;
