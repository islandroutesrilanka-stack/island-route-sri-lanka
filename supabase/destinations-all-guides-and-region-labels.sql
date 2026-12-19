-- DRAFT — NOT RUN. Needs the user's approval before it touches the live database.
-- All 22 remaining destination guides (Batches 1, 2 and 3) + region-label fixes +
-- one Pasikudah→Pasikuda spelling fix. Afterwards all 31 live rows are guides.
-- Every UPDATE is matched on id AND slug and guarded on the current value, so a
-- re-run (or a row someone has since edited) changes nothing. Expected row counts
-- are noted per statement; the transaction should be rolled back if any differ.
begin;

-- 1. Publish 22 guides: Batch 1 (6), Batch 2 (8), Batch 3 (8). Copy identical to the
--    seed in lib/destinations.ts. Only these editorial columns change: region,
--    image and published are left exactly as they are live.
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

update public.destinations set
  headline    = 'The first great capital, and still a pilgrimage city',
  description = 'The great stupas of the island''s first capital, and the Sri Maha Bodhi, tended by hand for more than two thousand years. This is a living pilgrimage city, not a ruin: see the stupas in the afternoon and stay for dusk at the sacred tree, when white-clad pilgrims outnumber visitors. Mihintale, where Buddhism arrived in 247 BC, is an early climb the next morning.',
  best_for    = '["History","Pilgrimage","Pairs with Mihintale"]'::jsonb,
  best_time   = 'Year-round · driest Jan–Sep',
  highlights  = '["The Sri Maha Bodhi at dusk","The great stupas","Mihintale''s early climb","White-clad pilgrims at the sacred tree"]'::jsonb
where id = '38bdbaee-535e-477c-9075-053dea51201f' and slug = 'anuradhapura' and coalesce(headline,'') = '';  -- expect 1

update public.destinations set
  headline    = 'The comfortable base in the middle of the Triangle',
  description = 'A crossroads village of tanks and scrub jungle, with Sigiriya, Polonnaruwa and the elephant parks all inside an hour. Stay here and the Triangle becomes a set of easy half-days: an ancient city in the morning, then an evening game drive at Minneriya or Kaudulla when the herds gather.',
  best_for    = '["Base for the Triangle","Elephants","Families"]'::jsonb,
  best_time   = 'Year-round · driest Jan–Sep',
  highlights  = '["Evening elephant drive at Minneriya or Kaudulla","Hurulu Eco Park","Polonnaruwa as a half-day","Village tanks and scrub jungle"]'::jsonb
where id = 'dedfd9ab-5ee9-4ba3-b5b9-2d58ff7912aa' and slug = 'habarana' and coalesce(headline,'') = '';  -- expect 1

update public.destinations set
  headline    = 'A dawn walk to the edge of the plateau at World''s End',
  description = 'High montane grassland and cloud forest at 2,100 metres, walked as one loop past Baker''s Falls to World''s End, where the plateau falls some nine hundred metres without warning. The loop takes about three unhurried hours. Leave before dawn to be at the gate when it opens, and reach the edge before nine, before the mist takes it.',
  best_for    = '["Hiking","Views","Early risers"]'::jsonb,
  best_time   = 'Dry Jan–Mar',
  highlights  = '["World''s End","Baker''s Falls","Montane grassland and cloud forest","The three-hour loop walk"]'::jsonb
where id = '1d2d8352-cd57-4326-befd-f33b28a5e638' and slug = 'horton-plains' and coalesce(headline,'') = '';  -- expect 1

update public.destinations set
  headline    = 'A ridge town on the edge of the hills',
  description = 'Balanced on the escarpment, where the land drops away to the southern plains and the sea shows on a clear evening. Above it sits Lipton''s Seat, the bench the tea baron surveyed his estates from. From here the train runs on to Ella along the ridge while your driver takes the luggage by road.',
  best_for    = '["Views","Tea country","The train to Ella"]'::jsonb,
  best_time   = 'Clearest Jan–Mar',
  highlights  = '["Lipton''s Seat","The escarpment view to the plains","Tea estates along the ridge","The train from Haputale to Ella"]'::jsonb
where id = '8392f559-d399-40a7-a699-7e294c618422' and slug = 'haputale' and coalesce(headline,'') = '';  -- expect 1

update public.destinations set
  headline    = 'Where the south coast finally empties out',
  description = 'A string of coves, one long wild beach, and green turtles coming ashore at Rekawa after dark, watched with the turtle project''s ranger. Inland, the rock temple at Mulkirigala is worth a morning. It is the quiet end of a southern route, roughly four hours from the airport.',
  best_for    = '["Quiet beaches","Turtles","Last nights"]'::jsonb,
  best_time   = 'Turtles year-round, peak Apr–Sep',
  highlights  = '["The Rekawa turtle watch","Mulkirigala rock temple","Coves and one long wild beach","An unhurried last night"]'::jsonb
where id = '1ef5f175-5b77-4c3f-870b-4b60a86c79eb' and slug = 'tangalle' and coalesce(headline,'') = '';  -- expect 1

update public.destinations set
  headline    = 'Where the river meets the sea, and Bawa''s garden',
  description = 'A river mouth and a long beach where the mangroves start. Take a boat through the mangroves of the Madu Ganga, and a few minutes inland walk Lunuganga, Geoffrey Bawa''s country estate, where tropical modernism was worked out over fifty years. Straight down the expressway from the airport, it makes an easy first night south.',
  best_for    = '["Architecture","River life","First nights"]'::jsonb,
  best_time   = 'Nov–Apr',
  highlights  = '["Lunuganga, Geoffrey Bawa''s estate","A mangrove boat on the Madu Ganga","Where the river meets the sea","The long beach"]'::jsonb
where id = 'a0b42ea6-2c6c-4948-a7a5-039290c36d61' and slug = 'bentota' and coalesce(headline,'') = '';  -- expect 1

update public.destinations set
  headline    = 'A deep-water harbour, a cliff temple and a reef',
  description = 'One of the finest natural deep-water harbours on earth, with Koneswaram temple on the cliff at Swami Rock and Pigeon Island''s reef a short boat ride off Nilaveli. Blue whales pass offshore between May and August, the east coast''s season, while the south-west is under the monsoon.',
  best_for    = '["Snorkelling","Temples","Whales"]'::jsonb,
  best_time   = 'May–Sep',
  highlights  = '["Koneswaram at Swami Rock","Pigeon Island''s reef","Blue whales offshore, May–Aug","Nilaveli beach"]'::jsonb
where id = '8835c356-f09d-4a38-bbe3-15219178a2be' and slug = 'trincomalee' and coalesce(headline,'') = '';  -- expect 1

update public.destinations set
  headline    = 'A glass-flat bay you can wade a hundred metres into',
  description = 'A shallow bay you can wade a hundred metres into and still stand up: the east''s most effortless swimming, and its most resort-shaped stretch of sand. It is about two hours south of Trincomalee, and the lagoon city of Batticaloa makes an easy day out.',
  best_for    = '["Easy swimming","Families","Resorts"]'::jsonb,
  best_time   = 'May–Sep',
  highlights  = '["The shallow, glass-flat bay","Wading a hundred metres out","A resort-lined beach","A day out to Batticaloa"]'::jsonb
where id = 'a035f352-905f-477d-a9e5-be72e3a49632' and slug = 'pasikuda' and coalesce(headline,'') = '';  -- expect 1

update public.destinations set
  headline    = 'The safari town, ten minutes from the Yala gate',
  description = 'An ancient stupa, a tank thick with birdlife at first light, and ten minutes between your bed and the Yala gate. It is the base for Yala''s early game drives and for an afternoon in Bundala''s wetland, with the coast road back west to Mirissa.',
  best_for    = '["Safari base","Birdlife","Early starts"]'::jsonb,
  best_time   = 'Year-round · Yala best Feb–Jul',
  highlights  = '["The tank at first light","The ancient stupa","Early drives into Yala","An afternoon at Bundala"]'::jsonb
where id = '6a15697f-bd81-4a74-b966-c999a94b0159' and slug = 'tissamaharama' and coalesce(headline,'') = '';  -- expect 1

update public.destinations set
  headline    = 'A RAMSAR wetland of lagoons, dunes and salt pans',
  description = 'It reads as quiet after Yala, until you start counting. Lagoons, dunes and salt pans fill with birds, and greater flamingos arrive with the northern winter. An afternoon here pairs naturally with a morning in Yala from a Tissamaharama base.',
  best_for    = '["Birdwatching","Flamingos","Quieter safari"]'::jsonb,
  best_time   = 'Flamingos Dec–Mar',
  highlights  = '["Greater flamingos, Dec–Mar","Lagoons and salt pans","Coastal dunes","An afternoon after Yala"]'::jsonb
where id = 'ed78f1c6-f3f9-4753-8ac5-80024328740a' and slug = 'bundala' and coalesce(headline,'') = '';  -- expect 1

update public.destinations set
  headline    = 'A lagoon city of bridges, forts and singing fish',
  description = 'Bridges over the lagoon, Dutch fort walls and Tamil kovils, and the singing fish said to hum beneath Kallady bridge on still full-moon nights, best heard from a boat with the engine off. It is an easy day out from the Pasikuda beaches.',
  best_for    = '["Culture","Lagoon life","Off the usual route"]'::jsonb,
  best_time   = 'May–Sep',
  highlights  = '["The Dutch fort","Tamil kovils","The singing fish under Kallady bridge","The lagoon by boat"]'::jsonb
where id = '4cf9f711-5ece-4bac-8acb-aadfe14dfa7e' and slug = 'batticaloa' and coalesce(headline,'') = '';  -- expect 1

update public.destinations set
  headline    = 'Kitesurfing and spinner dolphins on a sand spit',
  description = 'A sand spit between lagoon and open ocean, up the north-west coast beyond Negombo: flat-water kitesurfing in season, and spinner dolphins offshore in pods that run to the hundreds.',
  best_for    = '["Kitesurfing","Dolphins","Lagoon"]'::jsonb,
  best_time   = 'Kite May–Oct & Dec–Mar',
  highlights  = '["Flat-water kitesurfing on the lagoon","Spinner dolphin pods offshore","The sand spit","The open-ocean shore"]'::jsonb
where id = '952b0b4c-6aeb-4d97-a3ef-9d16db23c251' and slug = 'kalpitiya' and coalesce(headline,'') = '';  -- expect 1

update public.destinations set
  headline    = 'A peninsula with its own language, temples and palate',
  description = 'Nallur Kandaswamy Kovil''s gopuram, the rebuilt public library, a Dutch fort, palmyra on every horizon, and a crab curry worth the drive north on its own. Delft, Kayts and Karainagar lie off the peninsula, by ferry and causeway, and the road runs on to Point Pedro at the island''s tip.',
  best_for    = '["Culture","Food","Off the usual route"]'::jsonb,
  best_time   = 'May–Sep · Nallur festival Jul/Aug',
  highlights  = '["Nallur Kandaswamy Kovil","Jaffna crab curry","The Dutch fort","The rebuilt public library"]'::jsonb
where id = '4ab15ee6-f841-41c6-a99e-7fb81ef1eac5' and slug = 'jaffna' and coalesce(headline,'') = '';  -- expect 1

update public.destinations set
  headline    = 'Baobabs, a sea fort and the road to Adam''s Bridge',
  description = 'Reached by causeway: baobabs brought centuries ago by Arab traders, a Portuguese-Dutch fort on the water, and from Talaimannar the sandbank chain of Adam''s Bridge reaching toward India. Winter fills the salt pans with flamingos.',
  best_for    = '["History","Birdwatching","Off the usual route"]'::jsonb,
  best_time   = 'Birds Nov–Mar',
  highlights  = '["The baobabs","The Portuguese-Dutch fort","Adam''s Bridge from Talaimannar","Flamingos on the salt pans"]'::jsonb
where id = '5e31a596-aa3d-4c5b-bfb2-053fe08fa143' and slug = 'mannar' and coalesce(headline,'') = '';  -- expect 1

update public.destinations set
  headline    = 'An island of coral walls and wild ponies',
  description = 'About an hour out by ferry from Jaffna''s Kurikadduwan jetty: coral-block walls, a Dutch colonial ruin, a solitary baobab, and herds of wild ponies descended from Portuguese stock grazing the flats. Out in the morning, back by late afternoon.',
  best_for    = '["Island day trip","History","Wildlife"]'::jsonb,
  best_time   = 'May–Sep',
  highlights  = '["The wild ponies","Coral-block walls","The Dutch colonial ruin","The solitary baobab"]'::jsonb
where id = 'ce581e68-d691-4ab0-8d06-17fbeba0b673' and slug = 'delft' and coalesce(headline,'') = '';  -- expect 1

update public.destinations set
  headline    = 'The oldest and largest park, and its lakes',
  description = 'Named for the villus, natural rain-fed lakes scattered through dry forest. Fewer jeeps than Yala, and leopards that feel found rather than delivered. It is under three hours north-west of the airport, so a full day inside, in at opening with a packed breakfast, can start a trip.',
  best_for    = '["Leopards","Quieter safari","Wildlife"]'::jsonb,
  best_time   = 'Best Feb–Oct',
  highlights  = '["The villus","Leopards in the dry forest","A full day in the park","Fewer jeeps than Yala"]'::jsonb
where id = '4c45db26-6b9e-48fb-a8a5-bd019b398a66' and slug = 'wilpattu' and coalesce(headline,'') = '';  -- expect 1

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
--  order by region, slug;
-- select count(*) from public.destinations where published and coalesce(headline,'') <> '';  -- expect 31
-- select count(*) from public.posts where sections::text like '%Pasikudah%';  -- expect 0
