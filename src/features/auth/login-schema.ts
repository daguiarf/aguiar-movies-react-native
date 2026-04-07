import { z } from 'zod';

export const loginSchema = z.object({
  email: z
    .string({ error: 'Informe seu e-mail' })
    .email('Digite um e-mail válido'),
  password: z
    .string({ error: 'Informe sua senha' })
    .min(1, 'Informe sua senha'),
});

export type LoginFormData = z.infer<typeof loginSchema>;
