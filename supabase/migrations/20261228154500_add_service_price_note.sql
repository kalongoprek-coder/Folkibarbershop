alter table public.services
  add column if not exists price_note text not null default '';
