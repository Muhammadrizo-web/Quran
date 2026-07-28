-- QuranWay: схема базы данных для Supabase
-- Запускать целиком в Supabase Dashboard -> SQL Editor -> Run

-- ============ bookmarks ============
create table if not exists public.bookmarks (
  id uuid primary key default gen_random_uuid(),
  user_id text not null,
  surah_number int not null,
  surah_name text not null,
  ayah_number_in_surah int, -- null = закладка на всю суру
  created_at timestamptz not null default now()
);

create index if not exists bookmarks_user_id_idx on public.bookmarks (user_id);

alter table public.bookmarks enable row level security;

drop policy if exists "bookmarks_select_own" on public.bookmarks;
create policy "bookmarks_select_own" on public.bookmarks
  for select using ((select auth.jwt()->>'sub') = user_id);

drop policy if exists "bookmarks_insert_own" on public.bookmarks;
create policy "bookmarks_insert_own" on public.bookmarks
  for insert with check ((select auth.jwt()->>'sub') = user_id);

drop policy if exists "bookmarks_delete_own" on public.bookmarks;
create policy "bookmarks_delete_own" on public.bookmarks
  for delete using ((select auth.jwt()->>'sub') = user_id);

-- ============ user_settings ============
create table if not exists public.user_settings (
  user_id text primary key,
  theme text,
  font_size int,
  font_family text,
  translation_id text,
  translation_label text,
  language text,
  reciter_id text,
  show_transliteration boolean,
  notifications_enabled boolean,
  show_ayah_numbers boolean,
  updated_at timestamptz not null default now()
);

alter table public.user_settings enable row level security;

drop policy if exists "user_settings_select_own" on public.user_settings;
create policy "user_settings_select_own" on public.user_settings
  for select using ((select auth.jwt()->>'sub') = user_id);

drop policy if exists "user_settings_upsert_own" on public.user_settings;
create policy "user_settings_upsert_own" on public.user_settings
  for insert with check ((select auth.jwt()->>'sub') = user_id);

drop policy if exists "user_settings_update_own" on public.user_settings;
create policy "user_settings_update_own" on public.user_settings
  for update using ((select auth.jwt()->>'sub') = user_id)
  with check ((select auth.jwt()->>'sub') = user_id);

-- ============ reading_progress ============
create table if not exists public.reading_progress (
  user_id text primary key,
  surah_number int not null,
  surah_name text not null,
  ayah_number_in_surah int not null,
  updated_at timestamptz not null default now()
);

alter table public.reading_progress enable row level security;

drop policy if exists "reading_progress_select_own" on public.reading_progress;
create policy "reading_progress_select_own" on public.reading_progress
  for select using ((select auth.jwt()->>'sub') = user_id);

drop policy if exists "reading_progress_upsert_own" on public.reading_progress;
create policy "reading_progress_upsert_own" on public.reading_progress
  for insert with check ((select auth.jwt()->>'sub') = user_id);

drop policy if exists "reading_progress_update_own" on public.reading_progress;
create policy "reading_progress_update_own" on public.reading_progress
  for update using ((select auth.jwt()->>'sub') = user_id)
  with check ((select auth.jwt()->>'sub') = user_id);
