-- December 2026 fleet categories (matches lib/pricing.ts `dayRates`).
--
--   Sedan & Compact SUV            executive-sedan  1–3 guests   US$85/day
--   Comfort Crossover / Mini Van   premium-suv      1–4 guests   US$95/day
--   Modern Electric / Hybrid SUV   byd-electric     1–4 guests   US$120/day  (new row)
--   High-Roof Tour Van (KDH)       high-roof-van    up to 8      US$120/day
--
-- Prices are NOT stored here: they live in lib/pricing.ts and are joined on by
-- slug. This script only updates the names, capacities and copy the fleet
-- cards on / and /about#fleet read from the table, and adds the BYD row so the
-- electric / hybrid rate has a vehicle to sit on. The image paths are left as
-- they are; the BYD row borrows the crossover's photograph until a real one is
-- uploaded in /admin/images. Safe to re-run.

update public.vehicles
set name = 'Sedan & Compact SUV',
    category = 'Sedan car, Toyota Raize or similar · 1–3 guests',
    passengers = 3
where slug = 'executive-sedan';

update public.vehicles
set name = 'Comfort Crossover / Mini Van',
    category = 'Honda Vezel, mini van or similar · 1–4 guests',
    passengers = 4
where slug = 'premium-suv';

update public.vehicles
set name = 'High-Roof Tour Van (Toyota KDH)',
    category = 'Group · up to 8 guests & surfboards',
    passengers = 8,
    sort = 3
where slug = 'high-roof-van';

update public.vehicles set sort = 4 where slug = 'mini-coach';
update public.vehicles set sort = 5 where slug = 'safari-jeep';

insert into public.vehicles (slug, name, category, passengers, luggage, features, ideal_for, image, sort)
select 'byd-electric', 'Modern Electric / Hybrid SUV', 'BYD SUV or similar · 1–4 guests', 4,
       '3 large + 2 cabin',
       '["Near-silent electric or hybrid drive","Lower emissions on every route","Full climate control","Smooth, modern cabin"]'::jsonb,
       'Couples and small families who want a quiet, modern, lower-emission ride.',
       image, 2
from public.vehicles where slug = 'premium-suv'
on conflict (slug) do update
set name = excluded.name, category = excluded.category, passengers = excluded.passengers, sort = excluded.sort;

-- Check:
-- select slug, name, category, passengers, sort from public.vehicles order by sort;
