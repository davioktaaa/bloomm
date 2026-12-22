-- PROJECT BLOOM: sinkronisasi cloud opsional.
-- Jurnal dipisah dari progres agar sinkron jurnal dapat dimatikan secara mandiri.

create table if not exists public.bloom_state (
  user_id uuid primary key references auth.users (id) on delete cascade,
  progress jsonb not null,
  journal jsonb,
  updated_at timestamptz not null default now(),
  constraint bloom_state_progress_object check (jsonb_typeof(progress) = 'object'),
  constraint bloom_state_journal_array check (journal is null or jsonb_typeof(journal) = 'array'),
  constraint bloom_state_size check (
    pg_column_size(progress) < 500000 and coalesce(pg_column_size(journal), 0) < 2000000
  )
);

alter table public.bloom_state enable row level security;
alter table public.bloom_state force row level security;

-- DROP sebelum CREATE membuat skrip aman dijalankan ulang saat deployment.
drop policy if exists "bloom_state_select_own" on public.bloom_state;
drop policy if exists "bloom_state_insert_own" on public.bloom_state;
drop policy if exists "bloom_state_update_own" on public.bloom_state;
drop policy if exists "bloom_state_delete_own" on public.bloom_state;

create policy "bloom_state_select_own" on public.bloom_state
  for select to authenticated using (auth.uid() = user_id);
create policy "bloom_state_insert_own" on public.bloom_state
  for insert to authenticated with check (auth.uid() = user_id);
create policy "bloom_state_update_own" on public.bloom_state
  for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "bloom_state_delete_own" on public.bloom_state
  for delete to authenticated using (auth.uid() = user_id);

revoke all on public.bloom_state from anon;
-- Supabase memberi semua hak secara bawaan; cabut dulu (TRUNCATE melewati RLS).
revoke all on public.bloom_state from authenticated;
grant select, insert, update, delete on public.bloom_state to authenticated;
