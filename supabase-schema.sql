-- Run this in Supabase SQL Editor (Dashboard → SQL Editor) to create the analyses table.

create table if not exists analyses (
  id uuid default gen_random_uuid() primary key,
  topic text not null,
  summary text not null,
  sentiment_positive int not null default 0,
  sentiment_neutral int not null default 0,
  sentiment_negative int not null default 0,
  top_phrases text[] default '{}',
  source_counts jsonb default '{"reddit": 0, "news": 0, "hackernews": 0}',
  created_at timestamptz default now()
);

-- Optional: enable RLS and allow anonymous read/write for demo (restrict in production)
alter table analyses enable row level security;

create policy "Allow all for anon" on analyses
  for all using (true) with check (true);
