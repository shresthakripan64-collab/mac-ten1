-- Micten Technical Service Marketplace Schema
-- Run this in Supabase SQL Editor -> New query

create extension if not exists "pgcrypto";

create table if not exists public.profiles (
  id uuid primary key default gen_random_uuid(),
  email text unique,
  full_name text not null,
  role text not null default 'customer' check (role in ('customer', 'technician', 'admin')),
  specialty text check (specialty in ('electrical', 'plumbing', 'ac', 'appliance')),
  specialty_label text,
  city text default 'Kathmandu',
  experience_years integer default 0,
  completed_jobs integer default 0,
  avatar_url text,
  bio text,
  is_sample boolean not null default false,
  is_verified boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.admin_settings (
  id uuid primary key default gen_random_uuid(),
  default_commission_rate numeric(5,2) not null default 10.00 check (default_commission_rate >= 0 and default_commission_rate <= 50),
  updated_at timestamptz not null default now()
);

insert into public.admin_settings (default_commission_rate)
select 10.00
where not exists (select 1 from public.admin_settings);

create table if not exists public.services (
  id text primary key,
  title text not null,
  category text not null check (category in ('electrical', 'plumbing', 'ac', 'appliance')),
  category_label text not null,
  description text not null,
  inspection_fee integer not null default 500,
  estimated_duration text not null default '45-90 min',
  commission_rate numeric(5,2)
);

create table if not exists public.bookings (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid references public.profiles(id) on delete set null,
  customer_name text not null,
  customer_phone text not null,
  city_area text not null,
  service_id text references public.services(id) on delete restrict,
  service_title text not null,
  technician_id uuid references public.profiles(id) on delete set null,
  technician_name text,
  preferred_date date not null,
  issue_notes text not null,
  status text not null default 'Pending' check (status in ('Pending', 'Assigned', 'Completed', 'Cancelled')),
  service_amount integer,
  commission_rate_used numeric(5,2),
  commission_amount integer,
  technician_earnings integer,
  created_at timestamptz not null default now()
);

-- Automatically create a customer profile on Supabase Auth sign-up (never admin)
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name, role)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1)),
    'customer'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- Calculate commission and technician earnings when booking is Completed
create or replace function public.compute_booking_commission()
returns trigger
language plpgsql
as $$
declare
  v_rate numeric(5,2);
begin
  if new.status = 'Completed' and new.service_amount is not null then
    select coalesce(
      (select s.commission_rate from public.services s where s.id = new.service_id),
      (select a.default_commission_rate from public.admin_settings a limit 1),
      10.00
    ) into v_rate;

    new.commission_rate_used := v_rate;
    new.commission_amount := round((new.service_amount * v_rate) / 100.0);
    new.technician_earnings := greatest(0, new.service_amount - new.commission_amount);
  end if;
  return new;
end;
$$;

drop trigger if exists trg_compute_booking_commission on public.bookings;
create trigger trg_compute_booking_commission
  before insert or update on public.bookings
  for each row execute procedure public.compute_booking_commission();

-- Row Level Security
alter table public.profiles enable row level security;
alter table public.services enable row level security;
alter table public.admin_settings enable row level security;
alter table public.bookings enable row level security;

create policy "Public can read services"
  on public.services for select using (true);

create policy "Public can read technician profiles"
  on public.profiles for select using (role = 'technician' or auth.uid() = id);

create policy "Users can update own profile"
  on public.profiles for update using (auth.uid() = id);

create policy "Admins manage all profiles"
  on public.profiles for all
  using (exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'));

create policy "Public can read commission settings"
  on public.admin_settings for select using (true);

create policy "Admins manage settings"
  on public.admin_settings for all
  using (exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'));

create policy "Customers read own bookings"
  on public.bookings for select
  using (
    customer_id = auth.uid()
    or technician_id = auth.uid()
    or exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin')
  );

create policy "Customers create own bookings"
  on public.bookings for insert
  with check (customer_id = auth.uid() or customer_id is null);

create policy "Technicians and admins update bookings"
  on public.bookings for update
  using (
    technician_id = auth.uid()
    or customer_id = auth.uid()
    or exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin')
  );

-- Seed services
insert into public.services (id, title, category, category_label, description, inspection_fee, estimated_duration, commission_rate)
values
  ('srv-electrical-panel', 'Circuit Breaker, Inverter & House Wiring', 'electrical', 'Electrical', 'MCB distribution board fault tracing, inverter/UPS backup wiring, earthing inspection, and load balancing.', 500, '45-90 min', null),
  ('srv-ac-service', 'Split & Inverter AC Servicing and Gas Refill', 'ac', 'AC & HVAC', 'Jet-wash coil cleaning, drain-line unclogging, refrigerant pressure check, and compressor diagnostics.', 700, '60-120 min', null),
  ('srv-plumbing-leak', 'Leak Detection, Mixer Tap & Pump Fitting', 'plumbing', 'Plumbing', 'Concealed pipe leak isolation, water motor and pressure pump installation, geyser piping, and fixture replacement.', 450, '45-90 min', null),
  ('srv-appliance-repair', 'Washing Machine, Fridge & Geyser Repair', 'appliance', 'Appliances', 'PCB board troubleshooting, drum bearing replacement, refrigerator thermostat repair, and water heater servicing.', 600, '60-90 min', 12.00)
on conflict (id) do nothing;

-- Seed 3 sample technicians (marked Sample profile, Pending verification)
insert into public.profiles (id, full_name, role, specialty, specialty_label, city, experience_years, completed_jobs, bio, is_sample, is_verified)
values
  ('11111111-1111-1111-1111-111111111101', 'Ram Prasad', 'technician', 'electrical', 'Electrical & Wiring', 'Kathmandu', 11, 142, 'Specializes in three-phase distribution boards, inverter/UPS backup systems, and residential earthing audits.', true, false),
  ('11111111-1111-1111-1111-111111111102', 'Bhola', 'technician', 'plumbing', 'Plumbing & Pipe Fitting', 'Lalitpur', 9, 98, 'Handles CPVC/PPR line installations, submersible water pumps, pressure boosters, and concealed leak repair.', true, false),
  ('11111111-1111-1111-1111-111111111103', 'Krishna', 'technician', 'ac', 'AC & Appliance Repair', 'Bhaktapur', 7, 116, 'Certified in inverter split AC servicing, refrigerant recovery, front-load washing machines, and refrigerators.', true, false)
on conflict (id) do nothing;
