-- Brand rename: "Island Route" -> "Island Routes" in the two live site_settings
-- rows that override lib/site.ts and lib/data.ts at runtime.
-- Guarded: each update only fires if the row still holds the exact old value,
-- so re-running it is a no-op. The domain, email and every other key are untouched.
-- DRAFT: not run yet; needs the owner's go-ahead.

begin;

-- Pre-check (expect 2 rows, both with the old values):
select key, value from public.site_settings where key in ('site_name', 'seo_title') order by key;

update public.site_settings
   set value = 'Island Routes Sri Lanka'
 where key = 'site_name'
   and value = 'Island Route Sri Lanka';

update public.site_settings
   set value = 'Island Routes Sri Lanka | Private Journeys & Custom Tours'
 where key = 'seo_title'
   and value = 'Island Route Sri Lanka | Private Journeys & Custom Tours';

-- Post-check (expect the two new values):
select key, value from public.site_settings where key in ('site_name', 'seo_title') order by key;

commit;
