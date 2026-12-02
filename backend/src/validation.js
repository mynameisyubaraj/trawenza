import { z } from 'zod';
const email = z.string().trim().toLowerCase().max(254).email('Enter a valid email address.');
const password = z.string().min(1, 'Enter your password.').refine(v => Buffer.byteLength(v, 'utf8') <= 72, 'Password must be at most 72 bytes.');
export const loginSchema = z.object({ email, password }).strict();
export const registerSchema = loginSchema.extend({
  name: z.string().trim().min(2, 'Enter your full name.').max(100),
  phone: z.string().trim().regex(/^\d{10}$/, 'Enter a 10-digit phone number.'),
  password: password.refine(v => v.length >= 8, 'Password must be at least 8 characters.'),
});
