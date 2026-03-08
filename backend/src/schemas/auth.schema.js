import { z } from 'zod';

export const loginSchema = z.object({
  email: z.email('Email invalide'),
  password: z.string().min(1, 'Mot de passe requis'),
});

export const registerSchema = z.object({
  email: z.email('Email invalide'),
  password: z
    .string()
    .min(12, 'Minimum 12 caractères')
    .refine((v) => /[A-Z]/.test(v), 'doit contenir une majuscule')
    .refine((v) => /\d/.test(v), 'doit contenir un chiffre'),
});

export const forgotPasswordSchema = z.object({
  email: z.email('Email invalide'),
});

export const resetPasswordSchema = z.object({
  token: z.string().min(1, 'Token requis'),
  newPassword: z
    .string()
    .min(12, 'Minimum 12 caractères')
    .refine((v) => /[A-Z]/.test(v), 'doit contenir une majuscule')
    .refine((v) => /\d/.test(v), 'doit contenir un chiffre'),
});
