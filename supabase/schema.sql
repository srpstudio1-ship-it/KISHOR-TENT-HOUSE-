-- Kishor Tent House backend. Run this in Supabase SQL Editor.
-- Never put a service_role key in the public repository.
create extension if not exists pgcrypto;
create table if not exists public.admin_users(user_id uuid primary key references auth.users(id) on delete cascade,email text not null,role text not null check(role in('owner','admin')),created_at timestamptz not null default now());
create or replace function public.is_kth_admin() returns boolean language sql stable security definer set search_path=public set row_security=off as $$ select exists(select 1 from public.admin_users where user_id=auth.uid() and role in('owner','admin')); $$;
revoke all on function public.is_kth_admin() from public;
-- Storage RLS evaluates this helper for published public media and admin storage operations.
grant execute on function public.is_kth_admin() to anon,authenticated;
create table if not exists public.bookings(id uuid primary key default gen_random_uuid(),public_reference text not null unique,full_name text not null check(length(full_name) between 2 and 120),phone text not null check(phone ~ '^[0-9]{10}$'),event_type text not null,event_date date not null,requirements text not null default '',status text not null default 'Waiting' check(status in('Waiting','Approved','Declined','Completed')),created_at timestamptz not null default now());
create table if not exists public.media_assets(id uuid primary key default gen_random_uuid(),object_path text not null unique,media_type text not null,caption text not null default '',is_published boolean not null default true,uploaded_by uuid references auth.users(id) on delete set null,created_at timestamptz not null default now());
create table if not exists public.business_records(id uuid primary key default gen_random_uuid(),tool_key text not null,title text not null,amount numeric(14,2),event_date date,status text not null default 'Active',details jsonb not null default '{}'::jsonb,created_by uuid references auth.users(id) on delete set null,created_at timestamptz not null default now());
create table if not exists public.admin_audit_logs(id bigint generated always as identity primary key,action text not null,details text not null default '',actor_id uuid references auth.users(id) on delete set null,created_at timestamptz not null default now());
alter table public.admin_users enable row level security;
alter table public.bookings enable row level security;
alter table public.media_assets enable row level security;
alter table public.business_records enable row level security;
alter table public.admin_audit_logs enable row level security;
drop policy if exists "admin user reads own role" on public.admin_users;
create policy "admin user reads own role" on public.admin_users for select to authenticated using(user_id=auth.uid());
drop policy if exists "public can create booking requests" on public.bookings;
create policy "public can create booking requests" on public.bookings for insert to anon,authenticated with check(status='Waiting');
drop policy if exists "admins read bookings" on public.bookings;
create policy "admins read bookings" on public.bookings for select to authenticated using(public.is_kth_admin());
drop policy if exists "admins update bookings" on public.bookings;
create policy "admins update bookings" on public.bookings for update to authenticated using(public.is_kth_admin()) with check(public.is_kth_admin());
drop policy if exists "admins delete bookings" on public.bookings;
create policy "admins delete bookings" on public.bookings for delete to authenticated using(public.is_kth_admin());
drop policy if exists "public reads published media" on public.media_assets;
create policy "public reads published media" on public.media_assets for select to anon,authenticated using(is_published=true);
drop policy if exists "admins read all media" on public.media_assets;
create policy "admins read all media" on public.media_assets for select to authenticated using(public.is_kth_admin());
drop policy if exists "admins insert media metadata" on public.media_assets;
create policy "admins insert media metadata" on public.media_assets for insert to authenticated with check(public.is_kth_admin() and uploaded_by=auth.uid());
drop policy if exists "admins update media metadata" on public.media_assets;
create policy "admins update media metadata" on public.media_assets for update to authenticated using(public.is_kth_admin()) with check(public.is_kth_admin());
drop policy if exists "admins delete media metadata" on public.media_assets;
create policy "admins delete media metadata" on public.media_assets for delete to authenticated using(public.is_kth_admin());
drop policy if exists "admins manage business records" on public.business_records;
create policy "admins manage business records" on public.business_records for all to authenticated using(public.is_kth_admin()) with check(public.is_kth_admin());
drop policy if exists "admins read activity logs" on public.admin_audit_logs;
create policy "admins read activity logs" on public.admin_audit_logs for select to authenticated using(public.is_kth_admin());
drop policy if exists "admins write activity logs" on public.admin_audit_logs;
create policy "admins write activity logs" on public.admin_audit_logs for insert to authenticated with check(public.is_kth_admin() and actor_id=auth.uid());
grant select on public.admin_users to authenticated;
grant insert on public.bookings to anon,authenticated;
grant select,update,delete on public.bookings to authenticated;
grant select on public.media_assets to anon,authenticated;
grant insert,update,delete on public.media_assets to authenticated;
grant select,insert,update,delete on public.business_records to authenticated;
grant select,insert on public.admin_audit_logs to authenticated;
grant usage,select on sequence public.admin_audit_logs_id_seq to authenticated;
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values('public-gallery','public-gallery',false,52428800,array['image/jpeg','image/png','image/webp','image/gif','video/mp4','video/webm','video/quicktime'])
on conflict(id) do update set public=false,file_size_limit=excluded.file_size_limit,allowed_mime_types=excluded.allowed_mime_types;
drop policy if exists "public reads published Kishor gallery objects" on storage.objects;
create policy "public reads published Kishor gallery objects" on storage.objects for select to anon,authenticated using(bucket_id='public-gallery' and (public.is_kth_admin() or exists(select 1 from public.media_assets a where a.object_path=name and a.is_published=true)));
drop policy if exists "Kishor admins upload gallery objects" on storage.objects;
create policy "Kishor admins upload gallery objects" on storage.objects for insert to authenticated with check(bucket_id='public-gallery' and public.is_kth_admin() and (storage.foldername(name))[1]='gallery' and (storage.foldername(name))[2]=auth.uid()::text);
drop policy if exists "Kishor admins update gallery objects" on storage.objects;
create policy "Kishor admins update gallery objects" on storage.objects for update to authenticated using(bucket_id='public-gallery' and public.is_kth_admin()) with check(bucket_id='public-gallery' and public.is_kth_admin());
drop policy if exists "Kishor admins delete gallery objects" on storage.objects;
create policy "Kishor admins delete gallery objects" on storage.objects for delete to authenticated using(bucket_id='public-gallery' and public.is_kth_admin());
-- Create your owner in Supabase Authentication > Users, then run:
-- insert into public.admin_users(user_id,email,role)
-- select id,email,'owner' from auth.users where lower(email)=lower('YOUR_OWNER_EMAIL')
-- on conflict(user_id) do update set email=excluded.email,role='owner';


-- Owner-maintained business facts used as retrieval context for the Gemini assistant.
create table if not exists public.business_knowledge (
  id uuid primary key default gen_random_uuid(),
  slug text unique,
  category text not null default 'General',
  title text not null,
  content text not null,
  is_published boolean not null default true,
  updated_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.business_knowledge enable row level security;
drop policy if exists "admins manage business knowledge" on public.business_knowledge;
create policy "admins manage business knowledge" on public.business_knowledge
  for all to authenticated using (public.is_kth_admin()) with check (public.is_kth_admin());
grant select,insert,update,delete on public.business_knowledge to authenticated;

-- Initial verified facts from the current public website. Use owner-console > AI knowledge to edit/add details.
insert into public.business_knowledge(slug,category,title,content,is_published)
values
 ('business-profile','Business','Business profile','Kishor Tent House provides royal Marwadi wedding and event setup services. The public website lists Kheteswar Market, Naya Morseem, Rajasthan, India as its location. The public contact number is +91 98928 80155.',true),
 ('services-list','Services','Services offered','The public website lists royal tent and canopy arrangements, wedding mandap styling, stage and reception decor, lighting and sound, dining and seating arrangements, and family or special event support. The exact scope is confirmed after discussing the event.',true),
 ('enquiry-process','Bookings','How enquiries work','Visitors can send an enquiry using the website booking form or WhatsApp. The enquiry includes a reference number. Sending an enquiry does not confirm a booking. Staff must discuss the details and confirm the arrangements.',true),
 ('pricing-policy','Pricing','Pricing and availability','No fixed prices, discounts, packages, stock quantities or event availability are published in the website knowledge base. Do not guess. Ask the customer to contact Kishor Tent House for a quotation based on the event date, venue, guest count and setup requirements.',true)
on conflict(slug) do nothing;

-- Secure public lookup: a booking status can only be returned when BOTH its reference and registered phone match.
create or replace function public.kth_public_booking_status(p_reference text, p_phone text)
returns table(public_reference text, status text, event_type text, event_date date)
language sql stable security definer
set search_path = public
set row_security = off
as $$
  select b.public_reference, b.status, b.event_type, b.event_date
  from public.bookings b
  where upper(b.public_reference) = upper(left(coalesce(p_reference,''),40))
    and b.phone = left(coalesce(p_phone,''),10)
    and b.phone ~ '^[0-9]{10}$'
  limit 1;
$$;
revoke all on function public.kth_public_booking_status(text,text) from public;
grant execute on function public.kth_public_booking_status(text,text) to anon,authenticated;

-- Small server-only quota ledger to protect public Gemini usage from accidental or automated overuse.
create table if not exists public.ai_request_limits (
  client_key text primary key,
  window_started_at timestamptz not null,
  request_count integer not null default 0
);
alter table public.ai_request_limits enable row level security;
revoke all on public.ai_request_limits from anon,authenticated;

create or replace function public.consume_kth_ai_quota(
  p_client_key text,
  p_max_requests integer default 15,
  p_window_seconds integer default 3600
)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  v_count integer;
begin
  if auth.role() <> 'service_role' then
    raise exception 'Not authorized';
  end if;
  if p_client_key is null or p_client_key !~ '^[a-f0-9]{64}$' then
    raise exception 'Invalid quota key';
  end if;
  insert into public.ai_request_limits(client_key,window_started_at,request_count)
  values(p_client_key,now(),1)
  on conflict(client_key) do update set
    window_started_at = case
      when public.ai_request_limits.window_started_at < now() - make_interval(secs => greatest(1,p_window_seconds))
      then now() else public.ai_request_limits.window_started_at end,
    request_count = case
      when public.ai_request_limits.window_started_at < now() - make_interval(secs => greatest(1,p_window_seconds))
      then 1 else public.ai_request_limits.request_count + 1 end
  returning request_count into v_count;
  return v_count <= greatest(1,p_max_requests);
end;
$$;
revoke all on function public.consume_kth_ai_quota(text,integer,integer) from public;
grant execute on function public.consume_kth_ai_quota(text,integer,integer) to service_role;
