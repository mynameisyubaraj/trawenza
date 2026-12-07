CREATE TYPE public.app_role AS ENUM ('admin', 'user');
CREATE TABLE public.user_roles (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
 role public.app_role NOT NULL,
 UNIQUE(user_id, role)
);
GRANT SELECT ON public.user_roles TO authenticated;
GRANT ALL ON public.user_roles TO service_role;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
CREATE POLICY roles_owner_read ON public.user_roles FOR SELECT TO authenticated USING (user_id = (select auth.uid()));
CREATE FUNCTION public.has_role(_user_id uuid, _role public.app_role) RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS $$ SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role = _role) $$;
REVOKE EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) TO authenticated, service_role;
CREATE TABLE public.tour_settings (
 tour_id text PRIMARY KEY CHECK(char_length(tour_id) BETWEEN 1 AND 80),
 price integer CHECK (price BETWEEN 1000 AND 10000000),
 hidden boolean NOT NULL DEFAULT false,
 updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.tour_settings TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.tour_settings TO authenticated;
GRANT ALL ON public.tour_settings TO service_role;
ALTER TABLE public.tour_settings ENABLE ROW LEVEL SECURITY;
CREATE POLICY settings_public_read ON public.tour_settings FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY settings_admin_insert ON public.tour_settings FOR INSERT TO authenticated WITH CHECK ((select public.has_role((select auth.uid()), 'admin')));
CREATE POLICY settings_admin_update ON public.tour_settings FOR UPDATE TO authenticated USING ((select public.has_role((select auth.uid()), 'admin'))) WITH CHECK ((select public.has_role((select auth.uid()), 'admin')));
CREATE POLICY settings_admin_delete ON public.tour_settings FOR DELETE TO authenticated USING ((select public.has_role((select auth.uid()), 'admin')));