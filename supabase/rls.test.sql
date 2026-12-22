-- Uji RLS tanpa Supabase: jalankan di database Postgres kosong (bukan proyek produksi).
-- psql -v ON_ERROR_STOP=1 -d rls_test -f supabase/rls.test.sql
create role anon nologin;
create role authenticated nologin;
create schema auth;
create table auth.users (id uuid primary key);
create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
grant usage on schema auth to authenticated, anon;
alter default privileges in schema public grant all on tables to anon, authenticated;

\i supabase/schema.sql
\i supabase/schema.sql

insert into auth.users values ('00000000-0000-0000-0000-00000000000a'), ('00000000-0000-0000-0000-00000000000b');

set role authenticated;
set request.jwt.claim.sub = '00000000-0000-0000-0000-00000000000a';
insert into public.bloom_state (user_id, progress) values (auth.uid(), '{}');

set request.jwt.claim.sub = '00000000-0000-0000-0000-00000000000b';
do $$
declare n int;
begin
  select count(*) into n from public.bloom_state; assert n = 0, 'B membaca baris A';
  update public.bloom_state set progress = '{"x":1}'; get diagnostics n = row_count; assert n = 0, 'B mengubah baris A';
  delete from public.bloom_state; get diagnostics n = row_count; assert n = 0, 'B menghapus baris A';
  begin
    insert into public.bloom_state (user_id, progress) values ('00000000-0000-0000-0000-00000000000a', '{}');
    raise exception 'B menyisipkan atas nama A';
  exception when insufficient_privilege then null;
  end;
  begin
    truncate public.bloom_state;
    raise exception 'TRUNCATE diizinkan';
  exception when insufficient_privilege then null;
  end;
end $$;

set role anon;
do $$
begin
  perform count(*) from public.bloom_state;
  raise exception 'anon bisa membaca';
exception when insufficient_privilege then null;
end $$;
reset role;
\echo RLS OK
