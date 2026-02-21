CREATE POLICY "Providers can update applications for their gigs" ON public.applications FOR UPDATE USING (
  EXISTS (SELECT 1 FROM public.gigs WHERE id = gig_id AND provider_id = auth.uid())
);
CREATE POLICY "Workers can withdraw applications" ON public.applications FOR UPDATE USING (auth.uid() = worker_id);
