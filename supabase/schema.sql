-- PROJECT BLOOM: skema Supabase untuk sinkron opsional.
-- Jalankan di Supabase Dashboard > SQL Editor. Aman dijalankan berulang kali.
-- Progres dan jurnal dipisah kolom supaya jurnal sensitif hanya tersimpan
-- bila pengguna mengaktifkan sinkron jurnal (kolom journal = null jika tidak).

create table if not exists public.bloom_state (
  user_id    uuid primary key references auth.users (id) on delete cascade,
  progress   jsonb not null,
  journal    jsonb,
  updated_at timestamptz not null default now()
);

alter table public.bloom_state enable row level security;

-- Setiap pengguna hanya boleh menyentuh barisnya sendiri.
drop policy if exists "bloom_state_select_own" on public.bloom_state;
create policy "bloom_state_select_own" on public.bloom_state
  for select using (auth.uid() = user_id);

drop policy if exists "bloom_state_insert_own" on public.bloom_state;
create policy "bloom_state_insert_own" on public.bloom_state
  for insert with check (auth.uid() = user_id);

drop policy if exists "bloom_state_update_own" on public.bloom_state;
create policy "bloom_state_update_own" on public.bloom_state
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "bloom_state_delete_own" on public.bloom_state;
create policy "bloom_state_delete_own" on public.bloom_state
  for delete using (auth.uid() = user_id);

-- Batas ukuran agar baris tidak membengkak.
alter table public.bloom_state drop constraint if exists bloom_state_size;
alter table public.bloom_state
  add constraint bloom_state_size check (
    pg_column_size(progress) < 500000 and coalesce(pg_column_size(journal), 0) < 2000000
  );
