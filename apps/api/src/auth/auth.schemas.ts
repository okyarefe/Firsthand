import { z } from 'zod';

export const googleLoginSchema = z.object({
  credential: z.string().min(1).max(4096),
});

export type GoogleLoginDto = z.infer<typeof googleLoginSchema>;
