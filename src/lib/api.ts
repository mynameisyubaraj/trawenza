// Only public API configuration belongs here; credentials stay on the Express host.
export const TOKEN_KEY = 'travelease_token';
function validBase(value: string | undefined) {
  if (!value) return undefined;
  try {
    const url = new URL(value);
    const local = ['localhost', '127.0.0.1', '[::1]'].includes(url.hostname);
    if (url.username || url.password || url.search || url.hash) return undefined;
    if (url.protocol !== 'https:' && !(import.meta.env.DEV && local && url.protocol === 'http:')) return undefined;
    return url.href.replace(/\/+$/, '');
  } catch { return undefined; }
}
const API = validBase((import.meta.env['VITE_API_URL'] as string | undefined)?.trim());
export const accountsConfigured = Boolean(API);
export class ApiError extends Error {
  constructor(message: string, public status: number) { super(message); this.name = 'ApiError'; }
}
export async function apiRequest<T>(path: string, init: RequestInit = {}, tokenOverride?: string | null): Promise<T> {
  if (!API) throw new Error('Accounts are not connected. Configure VITE_API_URL with your hosted Express HTTPS API address, including /api.');
  if (!path.startsWith('/') || path.startsWith('//')) throw new Error('Invalid API path.');
  const token = tokenOverride === undefined ? (typeof window === 'undefined' ? null : localStorage.getItem(TOKEN_KEY)) : tokenOverride;
  const headers = new Headers(init.headers);
  headers.set('Content-Type', 'application/json');
  if (token) headers.set('Authorization', `Bearer ${token}`);
  let res: Response;
  try { res = await fetch(`${API}${path}`, { ...init, headers, signal: init.signal ?? AbortSignal.timeout(15000) }); }
  catch { throw new Error('Cannot reach the Trawenza account server. Please check your connection or try again later.'); }
  const body: unknown = await res.json().catch(() => { throw new Error('The Trawenza server returned an invalid response. Please try again later.'); });
  if (!res.ok) throw new ApiError(body && typeof body === 'object' && 'message' in body && typeof body.message === 'string' ? body.message : 'Request failed. Please try again.', res.status);
  return body as T;
}
