import { createContext, useContext, useEffect, useSyncExternalStore, type ReactNode } from 'react';
import { useRouter } from '@tanstack/react-router';
import { supabase } from '@/integrations/supabase/client';
import type { AuthStore } from './auth-store';
const AuthContext = createContext<AuthStore | null>(null);
export function AuthProvider({ store, children }: { store: AuthStore; children: ReactNode }) {
  const router = useRouter();
  useEffect(() => {
    let active = true;
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event) => {
      if (event === 'SIGNED_OUT') {
        store.clear();
        // Do not refetch private queries after sign-out.
        void router.options.context.queryClient.cancelQueries().then(() => router.options.context.queryClient.clear());
        void router.navigate({ to: '/auth', replace: true });
      } else if (['INITIAL_SESSION', 'SIGNED_IN', 'USER_UPDATED', 'PASSWORD_RECOVERY'].includes(event)) {
        if (event === 'PASSWORD_RECOVERY') store.setRecovery();
        // Auth callbacks must stay synchronous; run SDK reads after its lock is released.
        setTimeout(() => { if (active) void store.restore(); }, 0);
      }
    });
    let previousId = store.getSnapshot().user?.id;
    const unsubscribe = store.subscribe(() => {
      const id = store.getSnapshot().user?.id;
      if (id !== previousId) { previousId = id; void router.invalidate(); }
    });
    void store.restore();
    const refresh = () => { void store.restore(); };
    window.addEventListener('focus', refresh);
    return () => { active = false; subscription.unsubscribe(); unsubscribe(); window.removeEventListener('focus', refresh); };
  }, [store, router]);
  return <AuthContext.Provider value={store}>{children}</AuthContext.Provider>;
}
export function useAuth() {
  const store = useContext(AuthContext);
  if (!store) throw new Error('AuthProvider missing');
  const state = useSyncExternalStore(store.subscribe, store.getSnapshot, store.getServerSnapshot);
  return { ...state, store };
}
