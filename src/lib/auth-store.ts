import { supabase } from '@/integrations/supabase/client';
import { loginSchema, registrationSchema } from './account-validation';
export type AuthUser = { id: string; name: string; email: string; phone: string; isAdmin: boolean };
type State = { user: AuthUser | null; ready: boolean; error: string; recovery: boolean };
export function authMessage(error: { code?: string | undefined; message: string }) {
  if (error.code === 'invalid_credentials') return 'Email or password is incorrect.';
  if (error.code === 'email_not_confirmed') return 'Please confirm your email before signing in. Check your inbox and spam folder.';
  if (error.code === 'user_already_exists' || error.code === 'email_exists') return 'An account with this email already exists. Please sign in.';
  if (error.code?.includes('rate_limit')) return 'Too many attempts. Please wait a few minutes before trying again.';
  if (error.code === 'weak_password') return 'Choose a stronger password with at least 8 characters.';
  if (error.message.includes('fetch') || error.message.includes('network')) return 'Cannot reach the account service. Please check your connection and try again.';
  return error.message;
}
export function createAuthStore() {
  const initial: State = { user: null, ready: false, error: '', recovery: false };
  let state = initial;
  let pending: Promise<void> | undefined;
  let generation = 0;
  const listeners = new Set<() => void>();
  const update = (next: State) => { state = next; listeners.forEach(fn => fn()); };
  const clear = () => { generation++; update({ user: null, ready: true, error: '', recovery: false }); };
  const verify = async () => {
    const current = generation;
    try {
      const { data, error } = await supabase.auth.getUser();
      if (current !== generation) return;
      if (error) {
        if (error.name === 'AuthSessionMissingError' || error.status === 401 || error.status === 403) { clear(); return; }
        throw new Error(authMessage(error));
      }
      if (!data.user) { clear(); return; }
      const profile = await supabase.from('profiles').select('full_name,phone').eq('id', data.user.id).maybeSingle();
      if (current !== generation) return;
      if (profile.error || !profile.data) throw new Error('Your profile could not be loaded. Please try again.');
      const role=await supabase.rpc('has_role',{_user_id:data.user.id,_role:'admin'});
      if(current!==generation)return;
      if(role.error)throw new Error('Could not verify account permissions.');
      update({ user: { isAdmin:role.data===true, id: data.user.id, email: data.user.email ?? '', name: profile.data.full_name, phone: profile.data.phone ?? '' }, ready: true, error: '', recovery: state.recovery });
    } catch (error) {
      if (current === generation) update({ user: null, ready: true, error: error instanceof Error ? error.message : 'Could not verify your account.', recovery: state.recovery });
    }
  };
  return {
    getSnapshot: () => state,
    getServerSnapshot: () => initial,
    subscribe: (fn: () => void) => { listeners.add(fn); return () => { listeners.delete(fn); }; },
    async restore() {
      if (typeof window === 'undefined') return;
      if (!pending) pending = verify().finally(() => { pending = undefined; });
      await pending;
    },
    async authenticate(register: boolean, payload: unknown): Promise<'signed-in' | 'confirm-email'> {
      if (register) {
        const input = registrationSchema.parse(payload);
        const { data, error } = await supabase.auth.signUp({ email: input.email, password: input.password, options: { emailRedirectTo: window.location.origin, data: { full_name: input.name, phone: input.phone } } });
        if (error) throw new Error(authMessage(error));
        if (!data.user || data.user.identities?.length === 0) throw new Error('An account with this email may already exist. Please sign in or reset your password.');
        if (!data.session) return 'confirm-email';
      } else {
        const input = loginSchema.parse(payload);
        const { data, error } = await supabase.auth.signInWithPassword(input);
        if (error) throw new Error(authMessage(error));
        if (!data.session) throw new Error('The account service did not create a session. Please try again.');
      }
      generation++;
      await verify();
      if (!state.user) throw new Error(state.error || 'Your session could not be verified. Please try again.');
      return 'signed-in';
    },
    setRecovery() { update({ ...state, recovery: true }); },
    async logout() {
      // Cloud owns token persistence and refresh; clear local state even during a network outage.
      clear();
      const { error } = await supabase.auth.signOut();
      if (error) {
        await supabase.auth.signOut({ scope: 'local' });
        throw new Error(authMessage(error));
      }
    },
    clear,
  };
}
export type AuthStore = ReturnType<typeof createAuthStore>;
