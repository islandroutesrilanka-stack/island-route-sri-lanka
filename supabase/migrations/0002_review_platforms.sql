-- ============================================================
-- 0002 — review platforms: where each review was written
--
-- Purely additive and idempotent: safe to run repeatedly, and safe against
-- a database that already holds live rows. Nothing is dropped or renamed;
-- existing rows become `direct` reviews with no link and no date.
--
-- Column map (the admin labels in brackets):
--   name            [Guest name]        existing
--   country         [Country]           existing
--   trip            [Journey taken]     existing
--   rating          [Rating 1–5]        existing
--   text            [Review text]       existing
--   published       [Live / Draft]      existing
--   source_platform [Platform]          NEW  direct | google | tripadvisor |
--                                            getyourguide | facebook | instagram
--   source_url      [Original review]   NEW  link to the post or review
--   review_date     [Review date]       NEW
--   featured        [Featured]          NEW  shown first on /about#reviews
--
-- Google reviews are deliberately NOT stored here. Google's Maps Platform
-- terms forbid copying Places API content into your own database, so
-- /about fetches them live (lib/google-reviews.ts). A Google review pasted
-- by hand through Quick Import is a `google` row like any other.
--
-- Run in the Supabase SQL Editor (Dashboard → SQL → New query).
-- ============================================================

alter table public.reviews
  add column if not exists source_platform text not null default 'direct',
  add column if not exists source_url text,
  add column if not exists review_date date,
  add column if not exists featured boolean not null default false;

do $$
begin
  if not exists (
    select 1 from pg_constraint where conname = 'reviews_source_platform_check'
  ) then
    alter table public.reviews
      add constraint reviews_source_platform_check
      check (source_platform in
        ('direct', 'google', 'tripadvisor', 'getyourguide', 'facebook', 'instagram'));
  end if;
end $$;

-- PostgREST caches the schema; without this the API can reject the new
-- columns for a minute or two after the ALTER.
notify pgrst, 'reload schema';
