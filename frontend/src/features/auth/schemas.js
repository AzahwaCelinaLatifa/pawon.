import { z } from 'zod';

const email = z.email('Masukkan alamat email yang valid.');

export const loginSchema = z.object({
  email,
  password: z.string().min(1, 'Masukkan kata sandi.'),
});

export const registrationSchema = z.object({
  name: z.string().trim().min(1, 'Masukkan nama lengkap.'),
  email,
  password: z.string().min(8, 'Gunakan minimal 8 karakter.'),
});

export const recoverySchema = z.object({ email });
