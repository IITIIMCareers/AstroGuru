-- Run once in Supabase > SQL Editor. Only the server (secret key) can use this table.
create table public.orders (
  id uuid primary key default gen_random_uuid(),
  razorpay_order_id text not null unique,
  razorpay_payment_id text,
  product text not null,
  amount integer not null,
  name text not null,
  email text not null,
  phone text not null,
  input jsonb not null,
  status text not null default 'created',
  email_sent boolean not null default false,
  created_at timestamptz not null default now()
);
alter table public.orders enable row level security;
revoke all on public.orders from anon, authenticated;
grant select, insert, update on public.orders to service_role;
