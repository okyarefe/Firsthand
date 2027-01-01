import { z } from 'zod';

export const updateRequestSchema = z.object({
  active: z.boolean(),
});

export type UpdateRequest = z.infer<typeof updateRequestSchema>;
