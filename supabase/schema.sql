-- Hampas Pinas database. Paste the whole file into Supabase > SQL Editor and run it. Safe to run again.

create table if not exists public.content (
  collection text primary key check (collection in ('news','teams','players','lineup','alas','alasCoaches','alasAwards','watchlist','transfers','matches','calendar','announcements','leagues','seasons','publicPlayers')),
  items jsonb not null check (jsonb_typeof(items) = 'array'),
  updated_at timestamptz not null default now()
);
create table if not exists public.content_history (
  id bigint generated always as identity primary key, collection text not null, items jsonb not null, saved_at timestamptz not null default now()
);
create table if not exists public.requests (
  id bigint generated always as identity primary key,
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  type text not null check (type in ('Transfer report','Stat correction','News tip','New player')),
  subject text not null check (length(subject) between 1 and 200),
  email text not null check (length(email) <= 200 and email ~ '^[^@[:space:]]+@[^@[:space:]]+[.][^@[:space:]]+$'),
  details text not null default '' check (length(details) <= 1500),
  proof text not null default '' check (proof = '' or (length(proof) <= 500 and proof ~* '^https?://')),
  status text not null default 'Under review' check (status in ('Under review','Verified','Rejected')),
  created_at timestamptz not null default now()
);
-- who the admin is. Nobody can read or change this through the website.
create table if not exists public.admins (user_id uuid primary key references auth.users on delete cascade);

create or replace function public.is_admin() returns boolean language sql stable security definer set search_path = ''
as $$ select exists (select 1 from public.admins where user_id = (select auth.uid())) $$;

-- keep the last 10 versions of each collection, so a mistake can be undone
create or replace function public.keep_history() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.content_history (collection, items) values (old.collection, old.items);
  delete from public.content_history where collection = old.collection and id not in (select id from public.content_history where collection = old.collection order by id desc limit 10);
  new.updated_at := now();
  return new;
end $$;
drop trigger if exists content_history_keep on public.content;
create trigger content_history_keep before update on public.content for each row execute function public.keep_history();

-- at most 5 requests per person per hour
create or replace function public.limit_requests() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if (select count(*) from public.requests where user_id = new.user_id and created_at > now() - interval '1 hour') >= 5 then
    raise exception 'Too many requests. Please try again later.';
  end if;
  new.created_at := now();
  return new;
end $$;
drop trigger if exists requests_limit on public.requests;
create trigger requests_limit before insert on public.requests for each row execute function public.limit_requests();

-- Row Level Security: on for every table
alter table public.content enable row level security;
alter table public.content_history enable row level security;
alter table public.requests enable row level security;
alter table public.admins enable row level security;

revoke all on public.content, public.content_history, public.requests, public.admins from anon, authenticated;
grant select on public.content to anon, authenticated;
grant insert, update, delete on public.content to authenticated;
grant select on public.content_history to authenticated;
grant select, insert, update, delete on public.requests to authenticated;
grant execute on function public.is_admin() to anon, authenticated;

drop policy if exists "public content" on public.content;
create policy "public content" on public.content for select to anon using (collection in ('news','calendar','matches','leagues','seasons','publicPlayers'));
drop policy if exists "member content" on public.content;
create policy "member content" on public.content for select to authenticated using (true);
drop policy if exists "admin adds" on public.content;
create policy "admin adds" on public.content for insert to authenticated with check ((select public.is_admin()));
drop policy if exists "admin edits" on public.content;
create policy "admin edits" on public.content for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
drop policy if exists "admin deletes" on public.content;
create policy "admin deletes" on public.content for delete to authenticated using ((select public.is_admin()));

drop policy if exists "admin reads history" on public.content_history;
create policy "admin reads history" on public.content_history for select to authenticated using ((select public.is_admin()));

drop policy if exists "member sends own request" on public.requests;
create policy "member sends own request" on public.requests for insert to authenticated with check (user_id = (select auth.uid()) and status = 'Under review');
drop policy if exists "admin reads requests" on public.requests;
create policy "admin reads requests" on public.requests for select to authenticated using ((select public.is_admin()));
drop policy if exists "admin updates requests" on public.requests;
create policy "admin updates requests" on public.requests for update to authenticated using ((select public.is_admin()));
drop policy if exists "admin deletes requests" on public.requests;
create policy "admin deletes requests" on public.requests for delete to authenticated using ((select public.is_admin()));

-- Pictures: anyone can view, only the admin can add or change. 5 MB each, images only.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('pictures', 'pictures', true, 5242880, array['image/png','image/jpeg','image/webp'])
on conflict (id) do update set public = true, file_size_limit = 5242880, allowed_mime_types = excluded.allowed_mime_types;
drop policy if exists "admin manages pictures" on storage.objects;
create policy "admin manages pictures" on storage.objects for all to authenticated
  using (bucket_id = 'pictures' and (select public.is_admin())) with check (bucket_id = 'pictures' and (select public.is_admin()));

-- Paid plans (groundwork only: no payments yet). Only the admin, or a server using the secret key, can grant one.
create table if not exists public.memberships (
  user_id uuid primary key references auth.users on delete cascade,
  plan text not null default 'premium' check (plan in ('premium')),
  expires_at timestamptz,
  updated_at timestamptz not null default now()
);
alter table public.memberships enable row level security;
revoke all on public.memberships from anon, authenticated;
grant select on public.memberships to authenticated;
drop policy if exists "own membership" on public.memberships;
create policy "own membership" on public.memberships for select to authenticated using (user_id = (select auth.uid()) or (select public.is_admin()));

-- use this in future policies to lock paid content, e.g.  using (public.is_premium())
create or replace function public.is_premium() returns boolean language sql stable security definer set search_path = ''
as $$ select exists (select 1 from public.memberships where user_id = (select auth.uid()) and (expires_at is null or expires_at > now())) $$;

-- admin only: give premium for a number of days, or 0 to remove it
create or replace function public.admin_set_premium(member_email text, days int) returns text language plpgsql security definer set search_path = '' as $$
declare target uuid;
begin
  if not public.is_admin() then raise exception 'Admin only'; end if;
  select id into target from auth.users where lower(email) = lower(trim(member_email));
  if target is null then raise exception 'No account uses that email'; end if;
  if days <= 0 then delete from public.memberships where user_id = target; return 'Premium removed'; end if;
  insert into public.memberships (user_id, expires_at) values (target, now() + make_interval(days => days))
    on conflict (user_id) do update set expires_at = excluded.expires_at, updated_at = now();
  return 'Premium given for ' || days || ' days';
end $$;

-- admin only: counts for the analytics page (no names or emails leave the database)
create or replace function public.admin_stats() returns jsonb language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.is_admin() then raise exception 'Admin only'; end if;
  return (
    with members as (select * from auth.users u where not exists (select 1 from public.admins a where a.user_id = u.id))
    select jsonb_build_object(
      'registered', (select count(*) from members),
      'confirmed', (select count(*) from members where email_confirmed_at is not null),
      'google', (select count(*) from members where raw_app_meta_data->>'provider' = 'google'),
      'new7', (select count(*) from members where created_at > now() - interval '7 days'),
      'new30', (select count(*) from members where created_at > now() - interval '30 days'),
      'active30', (select count(*) from members where last_sign_in_at > now() - interval '30 days'),
      'premium', (select count(*) from public.memberships where expires_at is null or expires_at > now()),
      'requests', (select coalesce(jsonb_object_agg(status, n), '{}') from (select status, count(*) n from public.requests group by status) r),
      'daily', (select jsonb_agg(jsonb_build_object('day', to_char(d, 'YYYY-MM-DD'), 'count', (select count(*) from members where (created_at at time zone 'Asia/Manila')::date = d::date)) order by d)
                from generate_series((now() at time zone 'Asia/Manila')::date - 29, (now() at time zone 'Asia/Manila')::date, interval '1 day') d)
    )
  );
end $$;
revoke execute on function public.admin_stats(), public.admin_set_premium(text, int) from public, anon;
grant execute on function public.admin_stats(), public.admin_set_premium(text, int), public.is_premium() to authenticated;
