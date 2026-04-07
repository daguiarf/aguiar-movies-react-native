import { z } from 'zod';

export const registerSchema = z
  .object({
    username: z
      .string({ error: 'Informe um nome de usuário' })
      .min(3, 'Mínimo 3 caracteres')
      .max(30, 'Máximo 30 caracteres')
      .regex(/^[a-zA-Z0-9_]+$/, 'Apenas letras, números e _'),
    email: z
      .string({ error: 'Informe seu e-mail' })
      .email('Digite um e-mail válido'),
    password: z
      .string({ error: 'Informe uma senha' })
      .min(8, 'Mínimo 8 caracteres'),
    confirmPassword: z.string({ error: 'Confirme sua senha' }),
  })
  .refine((d) => d.password === d.confirmPassword, {
    message: 'As senhas não coincidem',
    path: ['confirmPassword'],
  });

export type RegisterFormData = z.infer<typeof registerSchema>;
