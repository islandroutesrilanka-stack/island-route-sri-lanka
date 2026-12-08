-- December 2026 fleet categories (matches lib/pricing.ts `dayRates`).
-- Mirrored by scripts/update-fleet.mjs, which applies the same changes.
--
--   Compact SUV / Sedan            executive-sedan  1–3 guests   US$85/day
--   Mid-Size Crossover SUV / MPV   premium-suv      1–4 guests   US$95/day
--   Modern Electric / Hybrid SUV   byd-electric     1–4 guests   US$120/day
--   High-Roof Tour Van             high-roof-van    up to 8      US$120/day
--
-- Prices are NOT stored here: they live in lib/pricing.ts and are joined on by
-- slug. This script updates the names, capacities, copy and images the fleet
-- cards on / and /about#fleet read, and adds the BYD row. Images are the graded
-- WebP files in /public/images/fleet, so run this only after they are deployed.
-- The BYD row has no photograph yet; its card draws a panel. Safe to re-run.

update public.vehicles
set name = 'Compact SUV / Sedan',
    category = 'Toyota Raize / Axio or similar · 1–3 guests',
    passengers = 3,
    image = '/images/fleet/compact-suv-toyota-raize.webp',
    sort = 0
where slug = 'executive-sedan';

update public.vehicles
set name = 'Mid-Size Crossover SUV / MPV',
    category = 'Honda Vezel / mini van or similar · 1–4 guests',
    passengers = 4,
    image = '/images/fleet/crossover-mpv-honda.webp',
    sort = 1
where slug = 'premium-suv';

update public.vehicles
set name = 'High-Roof Tour Van',
    category = 'Toyota HiAce (KDH) high-roof · up to 8 guests & surfboards',
    passengers = 8,
    image = '/images/fleet/high-roof-van-toyota-hiace.webp',
    sort = 3
where slug = 'high-roof-van';

update public.vehicles set image = '/images/fleet/mini-coach.webp', sort = 4 where slug = 'mini-coach';
update public.vehicles set image = '/images/fleet/safari-jeep.webp', sort = 5 where slug = 'safari-jeep';

insert into public.vehicles (slug, name, category, passengers, luggage, features, ideal_for, image, sort)
values ('byd-electric', 'Modern Electric / Hybrid SUV', 'BYD Atto 3 / Sealion or similar · 1–4 guests', 4,
        '3 large + 2 cabin',
        '["Near-silent electric or hybrid drive","Lower emissions on every route","Full climate control","Smooth, modern cabin"]'::jsonb,
        'Couples and small families who want a quiet, modern, lower-emission ride.',
        '', 2)
on conflict (slug) do update
set name = excluded.name, category = excluded.category, passengers = excluded.passengers,
    luggage = excluded.luggage, features = excluded.features, ideal_for = excluded.ideal_for,
    image = excluded.image, sort = excluded.sort;

-- Check:
-- select slug, name, category, passengers, image, sort from public.vehicles order by sort;
