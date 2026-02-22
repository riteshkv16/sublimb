-- ============================================
-- Sublimb — Supabase Database Schema
-- Run this in your Supabase SQL Editor
-- Dashboard > SQL Editor > New Query > Paste & Run
-- ============================================

-- 1. Profiles
create table if not exists public.profiles (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users(id) on delete cascade not null unique,
  name text default '',
  email text default '',
  founder_type text default 'solopreneur',
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

alter table public.profiles enable row level security;

create policy "Users can view own profile"
  on public.profiles for select
  using (auth.uid() = user_id);

create policy "Users can insert own profile"
  on public.profiles for insert
  with check (auth.uid() = user_id);

create policy "Users can update own profile"
  on public.profiles for update
  using (auth.uid() = user_id);

-- 2. Knowledge Bases
create table if not exists public.knowledge_bases (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users(id) on delete cascade not null unique,
  business_name text default '',
  business_description text default '',
  target_audience text default '',
  key_features text default '',
  unique_selling_points text default '',
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

alter table public.knowledge_bases enable row level security;

create policy "Users can view own knowledge base"
  on public.knowledge_bases for select
  using (auth.uid() = user_id);

create policy "Users can insert own knowledge base"
  on public.knowledge_bases for insert
  with check (auth.uid() = user_id);

create policy "Users can update own knowledge base"
  on public.knowledge_bases for update
  using (auth.uid() = user_id);

-- 3. Writer Voices
create table if not exists public.writer_voices (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users(id) on delete cascade not null unique,
  tone text default '',
  style text default '',
  personality text default '',
  example_phrases text default '',
  avoid_phrases text default '',
  example_posts jsonb default '[]'::jsonb,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

alter table public.writer_voices enable row level security;

create policy "Users can view own writer voice"
  on public.writer_voices for select
  using (auth.uid() = user_id);

create policy "Users can insert own writer voice"
  on public.writer_voices for insert
  with check (auth.uid() = user_id);

create policy "Users can update own writer voice"
  on public.writer_voices for update
  using (auth.uid() = user_id);

-- 4. Generated Posts
create table if not exists public.generated_posts (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users(id) on delete cascade not null,
  title text not null,
  content text not null,
  subreddit text not null,
  status text default 'draft',
  created_at timestamptz default now()
);

alter table public.generated_posts enable row level security;

create policy "Users can view own posts"
  on public.generated_posts for select
  using (auth.uid() = user_id);

create policy "Users can insert own posts"
  on public.generated_posts for insert
  with check (auth.uid() = user_id);

create policy "Users can update own posts"
  on public.generated_posts for update
  using (auth.uid() = user_id);

create policy "Users can delete own posts"
  on public.generated_posts for delete
  using (auth.uid() = user_id);

-- 5. Indexes for performance
create index if not exists idx_profiles_user_id on public.profiles(user_id);
create index if not exists idx_knowledge_bases_user_id on public.knowledge_bases(user_id);
create index if not exists idx_writer_voices_user_id on public.writer_voices(user_id);
create index if not exists idx_generated_posts_user_id on public.generated_posts(user_id);
create index if not exists idx_generated_posts_created_at on public.generated_posts(created_at desc);
