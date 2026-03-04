import { z } from 'zod';

export const banUserSchema = z.object({
  reason: z.string().min(3, 'Raison trop courte').max(500, 'Raison trop longue'),
  until: z.iso.datetime().optional(),
});

export const updateRoleSchema = z.object({
  role: z.enum(['user', 'moderator', 'admin']),
});

export const updateProfileSchema = z.object({
  pseudonyme: z.string().min(2).max(50).optional(),
  email: z.email().optional(),
});
