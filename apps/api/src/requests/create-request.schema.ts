import { z } from 'zod';

export const createRequestSchema = z.object({
  customerId: z.uuid(),
  question: z.string().trim().min(1).max(300),
});

export type CreateRequest = z.infer<typeof createRequestSchema>;
