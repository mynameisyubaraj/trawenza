import { z } from 'zod';
export type AccountForm = {name:string;email:string;phone:string;password:string;confirm:string};
const email = z.string().trim().toLowerCase().max(254, 'Email is too long.').email('Enter a valid email address.');
const password = z.string().min(1, 'Enter your password.').refine(v => new TextEncoder().encode(v).length <= 72, 'Password must be at most 72 bytes.');
export const loginSchema = z.object({ email, password });
export const registrationSchema = loginSchema.extend({
  name: z.string().trim().min(2, 'Enter your full name.').max(100, 'Full name must be at most 100 characters.'),
  phone: z.string().trim().regex(/^\d{10}$/, 'Enter a 10-digit phone number.'),
  password: password.refine(v => v.length >= 8, 'Password must be at least 8 characters.'),
});
export function accountError(form: AccountForm, register: boolean): string | null {
  const result = (register ? registrationSchema : loginSchema).safeParse(form);
  if (!result.success) return result.error.issues[0]?.message ?? 'Please check your details.';
  if (register && form.password !== form.confirm) return 'Passwords do not match.';
  return null;
}
export function accountPayload(form: AccountForm, register: boolean) {
  return register ? registrationSchema.parse(form) : loginSchema.parse(form);
}
