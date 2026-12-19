-- DRAFT — NOT RUN. Needs the user's approval before it touches the live database.
-- Batch 1 destination guides + region-label fixes + one Pasikudah→Pasikuda spelling fix.
-- Every UPDATE is matched on id AND slug and guarded on the current value, so a
-- re-run (or a row someone has since edited) changes nothing. Expected row counts
-- are noted per statement; the transaction should be rolled back if any differ.
begin;

-- 1. Batch 1: publish six guides (copy identical to the seed in lib/destinations.ts).
--    The guard (headline blank) means an existing guide is never overwritten.
update public.destinations set
  headline    = 'Five painted caves under one overhanging rock',
  description = 'Some 150 Buddha images and the finest surviving temple murals on the island, painted end to end across five caves sheltered beneath a granite overhang. The golden temple at the foot of the hill is modern; everything worth the climb is above it. Come in the late afternoon, after a morning on Sigiriya, when the light comes in low.',
  best_for    = '["History","Temple art","Pairs with Sigiriya"]'::jsonb,
  best_time   = 'Year-round · driest Jan–Sep',
  highlights  = '["Five painted cave temples","Some 150 Buddha images","Temple murals painted end to end","Late-afternoon light, after Sigiriya"]'::jsonb
where id = 'fa971a27-aef1-4055-b356-d5c56142c899' and slug = 'dambulla' and coalesce(headline,'') = '';  -- expect 1

update public.destinations set
  headline    = 'The medieval capital, seen by bicycle',
  description = 'Compact enough to cover on two wheels or on foot: royal audience halls, a man-made sea, and the serene colossi of Gal Vihara cut straight from the granite face. It is an easy day from a Sigiriya or Habarana base, about an hour each way, with an optional elephant safari at Minneriya or Kaudulla on the drive back.',
  best_for    = '["History","Cycling","Elephants nearby"]'::jsonb,
  best_time   = 'Year-round · driest Jan–Sep',
  highlights  = '["Gal Vihara rock-cut Buddhas","The royal audience halls","The man-made sea","Minneriya or Kaudulla elephant safari"]'::jsonb
where id = 'b11212ec-3033-4809-be04-6bba5b74965a' and slug = 'polonnaruwa' and coalesce(headline,'') = '';  -- expect 1

update public.destinations set
  headline    = 'Elephants in numbers, in any month',
  description = 'Open grassland around a great reservoir, where elephant herds are close to certain whatever the season: the surest big-game outing on the island. Go for the last two hours of light, when the elephants come down to the water, and add the feeding at the Elephant Transit Home. The park sits two hours from Yala, on the way back toward the airport.',
  best_for    = '["Elephants","Safari","Last stop before a flight"]'::jsonb,
  best_time   = 'Year-round',
  highlights  = '["Afternoon game drive by private jeep","Elephant Transit Home feeding","The Udawalawe reservoir","Herds at the water in the last light"]'::jsonb
where id = '81a9a807-62f0-4379-939b-3d6d85cc6f27' and slug = 'udawalawe' and coalesce(headline,'') = '';  -- expect 1

update public.destinations set
  headline    = 'The long, shallow bay where most people learn to surf',
  description = 'A wide sweep of sand and gentle, even waves that teach half the island to surf, with the breaks at Midigama and Hiriketiya a short drive along the coast. The stilt fishermen of the Koggala coast are just along the road. These days they are as much performance as livelihood, and it is worth knowing that before you go.',
  best_for    = '["Learning to surf","Surf trips","Beach stays"]'::jsonb,
  best_time   = 'Nov–Apr · surf season',
  highlights  = '["First surf lessons in the bay","Midigama and Hiriketiya breaks","Koggala stilt fishermen","Mirissa''s whale boats next door"]'::jsonb
where id = '424e3b69-5e48-4bf9-9566-a0985fc85498' and slug = 'weligama' and coalesce(headline,'') = '';  -- expect 1

update public.destinations set
  headline    = 'A sheltered bay ten minutes past Galle',
  description = 'A horseshoe of sand, calm enough to swim all season, with Jungle Beach and the peace pagoda a short climb over the headland. Galle Fort is ten minutes away, so the ramparts at sunset make an easy evening out.',
  best_for    = '["Swimming","Beach stays","Near Galle"]'::jsonb,
  best_time   = 'Nov–Apr',
  highlights  = '["Swimming in the sheltered bay","Jungle Beach","The peace pagoda on the headland","Galle Fort, ten minutes away"]'::jsonb
where id = '27744ded-56c1-41c8-8ee5-91d14497e533' and slug = 'unawatuna' and coalesce(headline,'') = '';  -- expect 1

update public.destinations set
  headline    = 'Twenty minutes from the airport, and a world softer than it',
  description = 'A Dutch canal, a beach lined with fishing catamarans, and the morning fish auction held on the sand. It is the closest coast to the terminal, so a late arrival or an early flight costs you almost nothing in road time: the easiest first or last night of a Sri Lanka route.',
  best_for    = '["First/last nights","Fishing culture","Near the airport"]'::jsonb,
  best_time   = 'Year-round',
  highlights  = '["The Dutch canal","Fishing catamarans on the beach","The morning fish auction on the sand","Negombo lagoon"]'::jsonb
where id = '4e972f2f-923a-4499-ab1c-dd0fee97d82b' and slug = 'negombo' and coalesce(headline,'') = '';  -- expect 1

-- 2. Region labels: align with the seven map regions in lib/regions.ts.
--    (arugam-bay is already 'East Coast' live — no change.)
update public.destinations set region = 'West Coast & Colombo' where id = '27cc9298-1745-4b12-898d-62a85c51ba02' and slug = 'colombo'      and region = 'Western Capital'; -- expect 1
update public.destinations set region = 'Hill Country'         where id = '640a387a-1b4f-4cc6-af1b-f9a2ea2d5a71' and slug = 'kandy'        and region = 'Hill Capital';    -- expect 1
update public.destinations set region = 'Hill Country'         where id = 'cd6d6f26-295a-4e1e-8d2d-bf0f7d6a1d7f' and slug = 'nuwara-eliya' and region = 'Tea Country';     -- expect 1
update public.destinations set region = 'The Wild South'       where id = '43acb71b-ef44-44f3-a9be-b8ed17440288' and slug = 'yala'         and region = 'Deep South';      -- expect 1

-- 3. Spelling: the one live blog post that still says "Pasikudah".
update public.posts set sections = replace(sections::text, 'Pasikudah', 'Pasikuda')::jsonb
where slug = 'when-to-visit-sri-lanka' and sections::text like '%Pasikudah%'; -- expect 1

commit;

-- Verify afterwards (read-only):
-- select slug, region, headline, best_time from public.destinations
--  where slug in ('dambulla','polonnaruwa','udawalawe','weligama','unawatuna','negombo','colombo','kandy','nuwara-eliya','yala') order by slug;
-- select count(*) from public.posts where sections::text like '%Pasikudah%';  -- expect 0
