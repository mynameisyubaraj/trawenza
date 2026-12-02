import { createContext, useContext, useEffect, useSyncExternalStore, type ReactNode } from 'react';
import { useRouter } from '@tanstack/react-router';
import { TOKEN_KEY } from './api';
import type { AuthStore } from './auth-store';
const AuthContext = createContext<AuthStore | null>(null);
export function AuthProvider({ store, children }: { store: AuthStore; children: ReactNode }) {
  const router = useRouter();
  useEffect(() => {
    void store.restore();
    let previousUser = store.getSnapshot().user;
    const unsubscribe = store.subscribe(() => {
      const user = store.getSnapshot().user;
      if (user?.id !== previousUser?.id) { previousUser = user; void router.invalidate(); }
    });
    const refresh = () => { void store.restore(); };
    const storage = (event: StorageEvent) => { if (event.key === TOKEN_KEY || event.key === null) refresh(); };
    window.addEventListener('focus', refresh);
    window.addEventListener('storage', storage);
    const timer = window.setInterval(refresh, 60000);
    return () => { unsubscribe(); window.clearInterval(timer); window.removeEventListener('focus', refresh); window.removeEventListener('storage', storage); };
  }, [store, router]);
  return <AuthContext.Provider value={store}>{children}</AuthContext.Provider>;
}
export function useAuth() {
  const store = useContext(AuthContext);
  if (!store) throw new Error('AuthProvider missing');
  const state = useSyncExternalStore(store.subscribe, store.getSnapshot, store.getSnapshot);
  return { ...state, store };
}
