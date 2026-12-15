-- ============================================================
-- 0003 — guest review submissions from /review
--
-- Purely additive and idempotent, like 0002: safe to run repeatedly and
-- against live rows. Existing reviews get guest_submitted = false and no
-- proof, so nothing on the site changes until a guest writes in.
--
-- What it adds
--   reviews.guest_submitted  [Guest submission]  true only for rows a guest
--                                                sent from /review
--   reviews.proof_path       [Photo / proof]     path in the private
--                                                review-proofs bucket
--
-- Who may do what
--   Guests (anon) may INSERT one kind of row only: a pending, unverified,
--   direct review. The policy pins every field a guest must not choose:
--   published = false, featured = false, sort = 0, platform 'direct', no
--   outside link, sane lengths, and a proof path in the expected shape.
--   Guests cannot read pending rows back (the existing public-read policy only
--   shows published = true), and cannot update or delete anything.
--   Admins approve by ticking Live in /admin/content/reviews, as before.
--
--   Photos go to a PRIVATE bucket. Guests may upload into guest/… only;
--   only admins may view (signed URLs in the admin) or delete. The proof is
--   for checking the trip happened and is never published.
--
-- Run in the Supabase SQL Editor (Dashboard → SQL → New query).
-- ============================================================

alter table public.reviews
  add column if not exists guest_submitted boolean not null default false,
  add column if not exists proof_path text;

drop policy if exists "reviews_guest_submit" on public.reviews;
create policy "reviews_guest_submit" on public.reviews
  for insert to anon, authenticated
  with check (
    guest_submitted = true
    and published = false
    and featured = false
    and sort = 0
    and source_platform = 'direct'
    and source_url is null
    and rating between 1 and 5
    and char_length(name) between 2 and 120
    and char_length(text) between 10 and 4000
    and coalesce(char_length(country), 0) <= 80
    and coalesce(char_length(trip), 0) <= 200
    and (
      proof_path is null
      or proof_path ~ '^guest/[0-9]{4}-[0-9]{2}/[0-9a-f-]{36}\.(jpg|png|webp)$'
    )
  );

-- Private bucket for the optional photo / proof of trip. 4 MB, images only.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('review-proofs', 'review-proofs', false, 4194304,
        array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update
  set public = false,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "review_proofs_guest_insert" on storage.objects;
create policy "review_proofs_guest_insert" on storage.objects
  for insert to anon, authenticated
  with check (
    bucket_id = 'review-proofs'
    and name ~ '^guest/[0-9]{4}-[0-9]{2}/[0-9a-f-]{36}\.(jpg|png|webp)$'
  );

drop policy if exists "review_proofs_admin_read" on storage.objects;
create policy "review_proofs_admin_read" on storage.objects
  for select using (bucket_id = 'review-proofs' and public.is_admin());

drop policy if exists "review_proofs_admin_delete" on storage.objects;
create policy "review_proofs_admin_delete" on storage.objects
  for delete using (bucket_id = 'review-proofs' and public.is_admin());

notify pgrst, 'reload schema';
