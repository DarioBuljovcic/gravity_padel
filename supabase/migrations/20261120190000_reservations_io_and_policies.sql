-- Guests and signed-in users book through public.create_reservation()
-- (SECURITY DEFINER, validates package/court/time, executable by anon).
-- Direct table inserts are therefore not needed and must not be possible:
-- the old public policy let any authenticated user insert arbitrary rows.
drop policy if exists "Allow public insert on reservations" on public.reservations;

-- Replace the overlapping SELECT policies (one per role/action is cheaper) and
-- evaluate is_admin() once per statement instead of once per row.
drop policy if exists "reservations_admin_all" on public.reservations;
drop policy if exists "reservations_select_own" on public.reservations;

create policy "reservations_select_own_or_admin"
  on public.reservations for select to authenticated
  using ((select auth.uid()) = user_id or (select public.is_admin()));

create policy "reservations_admin_insert"
  on public.reservations for insert to authenticated
  with check ((select public.is_admin()));

create policy "reservations_admin_update"
  on public.reservations for update to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

create policy "reservations_admin_delete"
  on public.reservations for delete to authenticated
  using ((select public.is_admin()));

-- Account page / history (filter by user, order by start) and the FK lint.
create index if not exists reservations_user_starts_idx
  on public.reservations (user_id, starts_at desc);

-- get_busy_slots(): active rows for one court within a day.
create index if not exists reservations_active_court_starts_idx
  on public.reservations (court_id, starts_at)
  where status = 'active';

-- Admin calendar, statistics and the reminder cron filter by time range.
create index if not exists reservations_starts_idx
  on public.reservations (starts_at);

-- blogs_slug_key (unique) already covers slug lookups.
drop index if exists public.blogs_slug_idx;
