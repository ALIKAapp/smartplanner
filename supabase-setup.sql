-- ─────────────────────────────────────────────────────────────
-- SmartPlanner database setup for Supabase
-- Run this once in Supabase → SQL Editor. Safe to run again.
-- ─────────────────────────────────────────────────────────────

-- Events (one row per wedding / shughuli)
create table if not exists public.events (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  join_code text not null unique,
  data jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

-- Committee members of each event
create table if not exists public.event_members (
  event_id uuid not null references public.events(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  name text,
  email text,
  role text not null default 'member' check (role in ('owner', 'admin', 'member')),
  title text not null default '',
  joined_at timestamptz not null default now(),
  primary key (event_id, user_id)
);
create index if not exists event_members_user_idx on public.event_members(user_id);

-- Every list item: guests, pledges, expenses, vendors, tasks, programme, meetings, reminders, activity
create table if not exists public.items (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events(id) on delete cascade,
  coll text not null,
  data jsonb not null default '{}'::jsonb,
  created_by text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists items_event_idx on public.items(event_id, coll);

-- ── helper checks ──
create or replace function public.sp_is_member(eid uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.event_members where event_id = eid and user_id = auth.uid());
$$;

create or replace function public.sp_is_manager(eid uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.event_members where event_id = eid and user_id = auth.uid() and role in ('owner', 'admin'));
$$;

-- ── row level security ──
alter table public.events enable row level security;
alter table public.event_members enable row level security;
alter table public.items enable row level security;

drop policy if exists "members read event" on public.events;
drop policy if exists "members edit event" on public.events;
drop policy if exists "owner deletes event" on public.events;
create policy "members read event" on public.events for select to authenticated using (public.sp_is_member(id));
create policy "members edit event" on public.events for update to authenticated using (public.sp_is_member(id)) with check (public.sp_is_member(id));
create policy "owner deletes event" on public.events for delete to authenticated using (owner_id = auth.uid());

drop policy if exists "members read committee" on public.event_members;
drop policy if exists "managers edit committee" on public.event_members;
drop policy if exists "managers remove members" on public.event_members;
create policy "members read committee" on public.event_members for select to authenticated using (public.sp_is_member(event_id));
create policy "managers edit committee" on public.event_members for update to authenticated
  using (public.sp_is_manager(event_id))
  with check (role <> 'owner' or user_id = (select e.owner_id from public.events e where e.id = event_id));
create policy "managers remove members" on public.event_members for delete to authenticated
  using (role <> 'owner' and (public.sp_is_manager(event_id) or user_id = auth.uid()));

drop policy if exists "members use items" on public.items;
create policy "members use items" on public.items for all to authenticated
  using (public.sp_is_member(event_id)) with check (public.sp_is_member(event_id));

-- Only the event details (data) can be edited directly; owner and code are fixed.
-- Signed-in users get table access; the row security rules above decide which rows.
grant usage on schema public to authenticated;
grant select, insert, update, delete on public.items to authenticated;
grant select, delete on public.events to authenticated;
grant select, delete on public.event_members to authenticated;
grant execute on function public.sp_is_member(uuid), public.sp_is_manager(uuid) to authenticated;
revoke insert, update on public.events from anon, authenticated;
grant update (data) on public.events to authenticated;
revoke insert, update on public.event_members from anon, authenticated;
grant update (title, role) on public.event_members to authenticated;
revoke all on public.events, public.event_members, public.items from anon;

-- ── actions the app calls ──
create or replace function public.sp_new_code() returns text
language plpgsql volatile set search_path = public as $$
declare
  alphabet text := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  code text;
begin
  loop
    code := '';
    for i in 1..6 loop
      code := code || substr(alphabet, 1 + floor(random() * length(alphabet))::int, 1);
    end loop;
    exit when not exists (select 1 from public.events where join_code = code);
  end loop;
  return code;
end $$;

create or replace function public.sp_create_event(p_data jsonb) returns uuid
language plpgsql security definer set search_path = public as $$
declare
  v_id uuid;
  v_name text;
  v_email text;
begin
  if auth.uid() is null then raise exception 'auth/not-signed-in'; end if;
  insert into public.events (owner_id, join_code, data)
    values (auth.uid(), public.sp_new_code(), coalesce(p_data, '{}'::jsonb))
    returning id into v_id;
  select coalesce(u.raw_user_meta_data->>'name', split_part(u.email, '@', 1)), u.email
    into v_name, v_email from auth.users u where u.id = auth.uid();
  insert into public.event_members (event_id, user_id, name, email, role)
    values (v_id, auth.uid(), v_name, v_email, 'owner');
  return v_id;
end $$;

create or replace function public.sp_join_event(p_code text) returns uuid
language plpgsql security definer set search_path = public as $$
declare
  v_id uuid;
  v_name text;
  v_email text;
begin
  if auth.uid() is null then raise exception 'auth/not-signed-in'; end if;
  select id into v_id from public.events where join_code = upper(trim(p_code));
  if v_id is null then raise exception 'join/not-found'; end if;
  select coalesce(u.raw_user_meta_data->>'name', split_part(u.email, '@', 1)), u.email
    into v_name, v_email from auth.users u where u.id = auth.uid();
  insert into public.event_members (event_id, user_id, name, email, role)
    values (v_id, auth.uid(), v_name, v_email, 'member')
    on conflict (event_id, user_id) do nothing;
  return v_id;
end $$;

-- Merge changes into an item or event (respects the security rules above)
create or replace function public.sp_patch_item(p_id uuid, p_patch jsonb) returns void
language sql security invoker set search_path = public as $$
  update public.items set data = data || p_patch, updated_at = now() where id = p_id;
$$;

create or replace function public.sp_patch_event(p_id uuid, p_patch jsonb) returns void
language sql security invoker set search_path = public as $$
  update public.events set data = data || p_patch where id = p_id;
$$;

revoke all on function public.sp_create_event(jsonb), public.sp_join_event(text), public.sp_patch_item(uuid, jsonb), public.sp_patch_event(uuid, jsonb), public.sp_new_code() from public, anon;
grant execute on function public.sp_create_event(jsonb), public.sp_join_event(text), public.sp_patch_item(uuid, jsonb), public.sp_patch_event(uuid, jsonb) to authenticated;

-- ── live updates ──
alter table public.items replica identity full;
alter table public.event_members replica identity full;
do $$
begin
  begin alter publication supabase_realtime add table public.events; exception when duplicate_object then null; end;
  begin alter publication supabase_realtime add table public.event_members; exception when duplicate_object then null; end;
  begin alter publication supabase_realtime add table public.items; exception when duplicate_object then null; end;
end $$;
