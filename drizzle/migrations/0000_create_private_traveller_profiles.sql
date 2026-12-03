CREATE TABLE public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name text NOT NULL DEFAULT 'Traveller' CHECK (char_length(btrim(full_name)) BETWEEN 2 AND 100),
  phone text CHECK (phone IS NULL OR phone ~ '^[0-9]{10}$'),
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.profiles TO authenticated;
GRANT UPDATE (full_name, phone) ON public.profiles TO authenticated;
GRANT ALL ON public.profiles TO service_role;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY profiles_owner_read ON public.profiles FOR SELECT TO authenticated USING (id = (select auth.uid()));
CREATE POLICY profiles_owner_update ON public.profiles FOR UPDATE TO authenticated USING (id = (select auth.uid())) WITH CHECK (id = (select auth.uid()));
CREATE FUNCTION public.create_traveller_profile() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE traveller_name text; traveller_phone text;
BEGIN
  traveller_name := COALESCE(NULLIF(btrim(NEW.raw_user_meta_data->>'full_name'), ''), NULLIF(btrim(NEW.raw_user_meta_data->>'name'), ''), 'Traveller');
  traveller_phone := NULLIF(btrim(NEW.raw_user_meta_data->>'phone'), '');
  IF char_length(traveller_name) NOT BETWEEN 2 AND 100 THEN RAISE EXCEPTION 'Full name must be between 2 and 100 characters'; END IF;
  IF traveller_phone IS NOT NULL AND traveller_phone !~ '^[0-9]{10}$' THEN RAISE EXCEPTION 'Phone must contain 10 digits'; END IF;
  INSERT INTO public.profiles (id, full_name, phone) VALUES (NEW.id, traveller_name, traveller_phone);
  RETURN NEW;
END;
$$;
REVOKE EXECUTE ON FUNCTION public.create_traveller_profile() FROM public, anon, authenticated;
CREATE TRIGGER on_trawenza_user_created AFTER INSERT ON auth.users FOR EACH ROW EXECUTE FUNCTION public.create_traveller_profile();
INSERT INTO public.profiles (id, full_name, phone)
SELECT id, 'Traveller', NULL FROM auth.users ON CONFLICT (id) DO NOTHING;