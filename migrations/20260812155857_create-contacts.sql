CREATE TABLE public.contacts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  message TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE UNIQUE INDEX contacts_email_unique
  ON public.contacts (lower(email));

ALTER TABLE public.contacts ENABLE ROW LEVEL SECURITY;

REVOKE SELECT, UPDATE, DELETE ON public.contacts FROM anon, authenticated;
GRANT INSERT ON public.contacts TO anon, authenticated;

CREATE POLICY "anyone can submit a contact"
  ON public.contacts
  FOR INSERT TO anon, authenticated
  WITH CHECK (true);
