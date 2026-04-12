INSERT INTO storage.buckets (id, name, public) VALUES ('audit-reports', 'audit-reports', false);

CREATE POLICY "Anyone can upload audit reports"
ON storage.objects FOR INSERT TO anon, authenticated
WITH CHECK (bucket_id = 'audit-reports');

CREATE POLICY "Admins can view audit reports"
ON storage.objects FOR SELECT TO authenticated
USING (bucket_id = 'audit-reports' AND public.has_role(auth.uid(), 'admin'));