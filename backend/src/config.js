import { z } from 'zod';
export function readConfig(env) {
  const schema = z.object({
    MONGODB_URI: z.string().min(1).refine(v => /^mongodb(?:\+srv)?:\/\//.test(v)),
    JWT_SECRET: z.string().min(64),
    PORT: z.coerce.number().int().min(1).max(65535).default(5000),
    CORS_ORIGINS: z.string().min(1),
    NODE_ENV: z.enum(['development', 'test', 'production']).default('production'),
  });
  const result = schema.safeParse(env);
  if (!result.success) throw new Error('Configure MONGODB_URI, JWT_SECRET (at least 64 characters), CORS_ORIGINS and a valid PORT on the Express host.');
  const origins = result.data.CORS_ORIGINS.split(',').map(v => v.trim());
  for (const origin of origins) {
    let url;
    try { url = new URL(origin); } catch { throw new Error('CORS_ORIGINS must contain exact website origins.'); }
    const local = ['localhost', '127.0.0.1'].includes(url.hostname);
    if (url.origin !== origin || url.username || url.password || (url.protocol !== 'https:' && !(result.data.NODE_ENV !== 'production' && local && url.protocol === 'http:'))) throw new Error('Use exact HTTPS origins for CORS; wildcard and path origins are not allowed.');
  }
  return { ...result.data, origins };
}
