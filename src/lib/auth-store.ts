import { z } from 'zod';
import { apiRequest, accountsConfigured, ApiError, TOKEN_KEY } from './api';
const userSchema = z.object({ id: z.string().min(1), name: z.string().min(1), email: z.email(), phone: z.string() });
const sessionSchema = z.object({ token: z.string().min(1), user: userSchema });
export type AuthUser = z.infer<typeof userSchema>;
type State = { user: AuthUser | null; ready: boolean; error: string };
export function createAuthStore() {
  let state: State = { user: null, ready: false, error: '' };
  let pending: Promise<void> | undefined;
  let generation = 0;
  const listeners = new Set<() => void>();
  const update = (next: State) => { state = next; listeners.forEach(fn => fn()); };
  const clear = () => { generation++; localStorage.removeItem(TOKEN_KEY); update({ user: null, ready: true, error: '' }); };
  const verify = async () => {
    const token = localStorage.getItem(TOKEN_KEY);
    if (!token || !accountsConfigured) { update({ user: null, ready: true, error: '' }); return; }
    const current = generation;
    try {
      const response = await apiRequest<unknown>('/auth/me', {}, token);
      const parsed = z.object({ user: userSchema }).parse(response);
      if (current === generation && localStorage.getItem(TOKEN_KEY) === token) update({ user: parsed.user, ready: true, error: '' });
    } catch (error) {
      if (current !== generation) return;
      if (error instanceof ApiError && error.status === 401) { clear(); return; }
      update({ user: null, ready: true, error: error instanceof Error ? error.message : 'Could not verify your account.' });
    }
  };
  return {
    getSnapshot: () => state,
    subscribe: (fn: () => void) => { listeners.add(fn); return () => { listeners.delete(fn); }; },
    async restore() {
      if (typeof window === 'undefined') return;
      if (!pending) pending = verify().finally(() => { pending = undefined; });
      await pending;
    },
    async authenticate(path: '/auth/login' | '/auth/register', payload: unknown) {
      const response = await apiRequest<unknown>(path, { method: 'POST', body: JSON.stringify(payload) }, null);
      const result = sessionSchema.safeParse(response);
      if (!result.success) throw new Error('The account server did not return a valid session. Please try again.');
      const me = z.object({ user: userSchema }).safeParse(await apiRequest<unknown>('/auth/me', {}, result.data.token));
      if (!me.success || me.data.user.id !== result.data.user.id) throw new Error('The account session could not be verified. Please sign in again.');
      localStorage.setItem(TOKEN_KEY, result.data.token);
      generation++;
      update({ user: me.data.user, ready: true, error: '' });
    },
    async logout() {
      const token = localStorage.getItem(TOKEN_KEY);
      clear();
      if (token && accountsConfigured) {
        try { await apiRequest('/auth/logout', { method: 'POST' }, token); }
        catch (error) { if (!(error instanceof ApiError && error.status === 401)) throw error; }
      }
    },
    clear,
  };
}
export type AuthStore = ReturnType<typeof createAuthStore>;
