CREATE TABLE public.audit_leads (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text NOT NULL,
  url text NOT NULL,
  domain text,
  grade text,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.audit_leads ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow anonymous inserts" ON public.audit_leads
  FOR INSERT TO anon, authenticated WITH CHECK (true);

CREATE POLICY "Admins can read leads" ON public.audit_leads
  FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'));