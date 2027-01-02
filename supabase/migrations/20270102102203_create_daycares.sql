create table public.daycares (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  address text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.daycares enable row level security;

revoke all on table public.daycares from anon, authenticated;

insert into public.daycares (id, name, address) values
  ('11111111-1111-4111-8111-111111111111', 'Guardería Sala Soles', 'Av. Sarmiento 1234, Córdoba'),
  ('22222222-2222-4222-8222-222222222222', 'Guardería Sala Lunitas', 'Calle Los Alisos 456, Córdoba'),
  ('33333333-3333-4333-8333-333333333333', 'Guardería Sala Estrellitas', 'Bv. San Juan 789, Córdoba'),
  ('44444444-4444-4444-8444-444444444444', 'Guardería Sala Arcoíris', 'Ruta 9 Km 12, Córdoba');
