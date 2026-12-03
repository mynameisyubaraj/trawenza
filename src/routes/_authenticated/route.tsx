import { createFileRoute, Outlet, redirect } from '@tanstack/react-router';
import { supabase } from '@/integrations/supabase/client';
// Cloud-auth gate: session storage is browser-only; private data remains protected by RLS.
export const Route = createFileRoute('/_authenticated')({
  ssr: false,
  beforeLoad: async ({ location }) => {
    const { data, error } = await supabase.auth.getUser();
    if (error || !data.user) throw redirect({ to: '/auth', search: { redirect: location.href } });
    return { accountUser: data.user };
  },
  component: Outlet,
});
