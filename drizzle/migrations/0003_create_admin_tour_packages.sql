CREATE TABLE public.tour_packages (id text PRIMARY KEY DEFAULT gen_random_uuid()::text, title text NOT NULL CHECK (char_length(title) BETWEEN 3 AND 120), destination_id text NOT NULL, category text NOT NULL, days integer NOT NULL CHECK(days BETWEEN 1 AND 60), nights integer NOT NULL CHECK(nights >= 0 AND nights <= days), price integer NOT NULL CHECK(price BETWEEN 1000 AND 10000000), description text NOT NULL CHECK(char_length(description) BETWEEN 20 AND 5000), departure text NOT NULL CHECK(char_length(departure) BETWEEN 2 AND 100), capacity integer NOT NULL CHECK(capacity BETWEEN 1 AND 100), dates text[] NOT NULL CHECK(cardinality(dates) BETWEEN 1 AND 100), created_at timestamptz NOT NULL DEFAULT now());
GRANT SELECT ON public.tour_packages TO anon, authenticated;
GRANT INSERT, UPDATE ON public.tour_packages TO authenticated;
GRANT ALL ON public.tour_packages TO service_role;
ALTER TABLE public.tour_packages ENABLE ROW LEVEL SECURITY;
CREATE POLICY packages_catalog_read ON public.tour_packages FOR SELECT TO anon,authenticated USING (true);
CREATE POLICY packages_admin_insert ON public.tour_packages FOR INSERT TO authenticated WITH CHECK ((SELECT public.has_role((SELECT auth.uid()),'admin')));
CREATE POLICY packages_admin_update ON public.tour_packages FOR UPDATE TO authenticated USING ((SELECT public.has_role((SELECT auth.uid()),'admin'))) WITH CHECK ((SELECT public.has_role((SELECT auth.uid()),'admin')));
CREATE INDEX tour_packages_created_idx ON public.tour_packages(created_at DESC);