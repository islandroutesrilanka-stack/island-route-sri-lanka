-- DRAFT, NOT RUN. Needs the owner's go-ahead before it touches the live database.
--
-- Transport-only inclusions (Dec 2026). Every tour price is the vehicle and
-- chauffeur only; site tickets, national park fees, 4x4 safari jeeps, hotels
-- and guests' meals are paid on the day. Thirteen rows still listed some of
-- those as included in `tours.includes`.
--
-- The site no longer displays `tours.includes`: app/tours/[slug]/page.tsx now
-- renders the fixed lists in lib/pricing.ts (includedInPrice / paidOnTheDay).
-- So this update only stops the column disagreeing with the policy, for the
-- admin editor and anything that reads the table later. The seed arrays in
-- lib/journeys.ts and lib/tours.ts were cleaned the same way.
--
-- Generated from a read-only snapshot of the rows. Each UPDATE matches on
-- both id and slug, so a renamed or re-created row is left alone. Run it in
-- one transaction and check the count is 13 before committing.

BEGIN;

-- classic-all-island-route
--   was: ["Private A/C vehicle & chauffeur-guide throughout", "All fuel, tolls, parking and the driver's own costs", "Private 4x4 jeep and tracker for the Udawalawe game drive", "Udawalawe national park entry and permits", "Sigiriya and Dambulla site tickets, and temple donations", "A shortlist of stays at each of the five stops, on request", "Airport pickup & drop-off, bottled water daily", "24/7 WhatsApp support"]
UPDATE public.tours SET includes = '["Private A/C vehicle & chauffeur-guide throughout", "All fuel, tolls, parking and the driver''s own costs", "A shortlist of stays at each of the five stops, on request", "Airport pickup & drop-off, bottled water daily", "24/7 WhatsApp support"]'::jsonb
 WHERE id = 'cbc83542-2540-4ec6-94ab-543bab264b4e' AND slug = 'classic-all-island-route';

-- cultural-odyssey
--   was: ["Private A/C vehicle & chauffeur-guide throughout", "Chartered licensed site guide at Anuradhapura and Polonnaruwa", "Cultural Triangle site tickets and temple donations", "All fuel, tolls, parking and the driver's own costs", "A shortlist of heritage stays near each night's stop, on request", "Airport pickup & drop-off, bottled water daily", "24/7 WhatsApp support"]
UPDATE public.tours SET includes = '["Private A/C vehicle & chauffeur-guide throughout", "All fuel, tolls, parking and the driver''s own costs", "A shortlist of heritage stays near each night''s stop, on request", "Airport pickup & drop-off, bottled water daily", "24/7 WhatsApp support"]'::jsonb
 WHERE id = '57c23562-b92d-45a6-a874-485c5c407693' AND slug = 'cultural-odyssey';

-- grand-island-circuit-14-days
--   was: ["Private A/C vehicle & chauffeur-guide throughout", "All fuel, parking, and driver accommodation", "Airport pickup & drop-off", "Highland railway reservations", "24/7 WhatsApp support"]
UPDATE public.tours SET includes = '["Private A/C vehicle & chauffeur-guide throughout", "All fuel, parking, and driver accommodation", "Airport pickup & drop-off", "24/7 WhatsApp support"]'::jsonb
 WHERE id = 'd967e9d1-6803-445b-b098-884499211d7d' AND slug = 'grand-island-circuit-14-days';

-- hill-country-tea-trails-5-days
--   was: ["Private A/C vehicle & chauffeur-guide throughout", "All fuel, parking, and driver accommodation", "Railway reservations", "24/7 WhatsApp support"]
UPDATE public.tours SET includes = '["Private A/C vehicle & chauffeur-guide throughout", "All fuel, parking, and driver accommodation", "24/7 WhatsApp support"]'::jsonb
 WHERE id = '3424d739-78f9-4314-9b99-086e2312741b' AND slug = 'hill-country-tea-trails-5-days';

-- leopard-light-safari-journey
--   was: ["Private A/C vehicle & chauffeur-guide between parks", "Private 4x4 jeep and tracker for every game drive", "All national park entry fees and permits", "All fuel, tolls, parking and the driver's own costs", "Dawn departures timed to the park gates, water and a cool box in the jeep", "Airport pickup & drop-off, bottled water daily", "24/7 WhatsApp support"]
UPDATE public.tours SET includes = '["Private A/C vehicle & chauffeur-guide between parks", "All fuel, tolls, parking and the driver''s own costs", "Dawn departures timed to the park gates", "Airport pickup & drop-off, bottled water daily", "24/7 WhatsApp support"]'::jsonb
 WHERE id = '49a8dcf7-030f-41ad-825e-b0bcf1dcc84a' AND slug = 'leopard-light-safari-journey';

-- luxe-serenity-in-the-hills
--   was: ["Private A/C vehicle & chauffeur-guide throughout", "All fuel, tolls, parking and the driver's own costs", "Reserved first-class observation seats, Haputale–Ella", "Private tea factory tour and a guided tasting with the estate's taster", "Horton Plains park entry and a licensed nature guide", "Airport pickup & drop-off, bottled water daily", "24/7 WhatsApp support"]
UPDATE public.tours SET includes = '["Private A/C vehicle & chauffeur-guide throughout", "All fuel, tolls, parking and the driver''s own costs", "Airport pickup & drop-off, bottled water daily", "24/7 WhatsApp support"]'::jsonb
 WHERE id = '825bdf99-a494-4882-8d2f-b3d51356b026' AND slug = 'luxe-serenity-in-the-hills';

-- minneriya-elephant-gathering
--   was: ["Private 4×4 jeep", "Park entrance coordination", "Hotel pickup nearby", "Binoculars & water"]
UPDATE public.tours SET includes = '["Private car & driver to the park and back", "Fuel & parking", "Hotel pickup nearby", "Binoculars & water"]'::jsonb
 WHERE id = '5a324e7d-e527-4c06-8a3f-1686e6107bb8' AND slug = 'minneriya-elephant-gathering';

-- palmyra-and-pearl-northern-passage
--   was: ["Private A/C vehicle & chauffeur-guide throughout", "All fuel, tolls, parking and the driver's own costs", "Tamil-speaking guide for the peninsula", "Delft and Nagadeepa ferry crossings, arranged and timed", "Private jeep and tracker for the Wilpattu game drive", "Airport pickup & drop-off, bottled water daily", "24/7 WhatsApp support"]
UPDATE public.tours SET includes = '["Private A/C vehicle & chauffeur-guide throughout", "All fuel, tolls, parking and the driver''s own costs", "Airport pickup & drop-off, bottled water daily", "24/7 WhatsApp support"]'::jsonb
 WHERE id = 'fe886f89-0bce-4563-9ff2-654fd6e2aecc' AND slug = 'palmyra-and-pearl-northern-passage';

-- salt-and-season-east-coast
--   was: ["Private A/C vehicle & chauffeur-guide throughout", "All fuel, tolls, parking and the driver's own costs", "Snorkelling boat and equipment at Pigeon Island", "Guided lagoon paddle at Pottuvil", "Surf guiding and board hire at Arugam Bay", "Airport pickup & drop-off, bottled water daily", "24/7 WhatsApp support"]
UPDATE public.tours SET includes = '["Private A/C vehicle & chauffeur-guide throughout", "All fuel, tolls, parking and the driver''s own costs", "Airport pickup & drop-off, bottled water daily", "24/7 WhatsApp support"]'::jsonb
 WHERE id = 'a5e31ad1-bf20-470d-bf75-79a873ecb369' AND slug = 'salt-and-season-east-coast';

-- sun-kissed-horizons-southern-escape
--   was: ["Private A/C vehicle & chauffeur-guide throughout", "All fuel, tolls, parking and the driver's own costs", "Private half-day cookery session with a local family", "Small-boat whale excursion with a licensed skipper (in season)", "Ayurvedic consultation and treatment at a certified centre", "Rekawa turtle watch with the conservation project's ranger", "Airport pickup & drop-off, bottled water daily", "24/7 WhatsApp support"]
UPDATE public.tours SET includes = '["Private A/C vehicle & chauffeur-guide throughout", "All fuel, tolls, parking and the driver''s own costs", "Airport pickup & drop-off, bottled water daily", "24/7 WhatsApp support"]'::jsonb
 WHERE id = '79a97a90-4299-4b29-8668-a6540f280cad' AND slug = 'sun-kissed-horizons-southern-escape';

-- udawalawe-elephant-safari
--   was: ["Private 4×4 jeep", "Park entrance coordination", "Hotel pickup nearby", "Binoculars & water"]
UPDATE public.tours SET includes = '["Private car & driver to the park and back", "Fuel & parking", "Hotel pickup nearby", "Binoculars & water"]'::jsonb
 WHERE id = '767dc6a9-dcd3-477a-8946-d0e71dfe9027' AND slug = 'udawalawe-elephant-safari';

-- wild-coast-safari-beaches-10-days
--   was: ["Private A/C vehicle & chauffeur-guide throughout", "All fuel, parking, and driver accommodation", "Safari jeep coordination", "24/7 WhatsApp support"]
UPDATE public.tours SET includes = '["Private A/C vehicle & chauffeur-guide throughout", "All fuel, parking, and driver accommodation", "24/7 WhatsApp support"]'::jsonb
 WHERE id = '6439e13a-d99f-4bab-aecb-2dca893e9e38' AND slug = 'wild-coast-safari-beaches-10-days';

-- yala-leopard-safari
--   was: ["Private 4×4 jeep", "Park entrance coordination", "Hotel pickup nearby", "Binoculars & water"]
UPDATE public.tours SET includes = '["Private car & driver to the park and back", "Fuel & parking", "Hotel pickup nearby", "Binoculars & water"]'::jsonb
 WHERE id = 'adc4ab61-fc33-45e1-94aa-013ea2eab106' AND slug = 'yala-leopard-safari';

-- Expect 13 rows above. Then:
COMMIT;
