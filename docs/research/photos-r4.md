# Photos, round 4

Helper-agent notes for the round 4 photo work (rules: D-052). Only `content/photos.json` and `public/photos/` were changed.

## Result

- `content/photos.json`: 267 to **379** photos (112 new files, each with a `-thumb` file). Two photos that were already there, `ganges-delta-from-space` and `gutenberg-printing-press`, were also linked to the new core items. I first downloaded new copies under the same ids, then saw the clash, put the original files back from git, and only added links and the `core-academics` area to the existing entries.
- `npx tsx scripts/validate-content.ts`: **passed, no errors** (photo or other). I ran it after the history and geography files were in place, so all links to `hi-*` and `ge-*` items were checked against the current files.

### Photos per area (a photo counts for every area in its `areas`)

| Area | Before | After | New |
|---|---|---|---|
| physical-education | 13 | **23** | 10 |
| technology-ai | 13 | **23** | 10 |
| financial-literacy | 10 | **24** | 14 |
| core-academics | 53 | **139** | 84 new + 2 existing re-linked |

A few photos belong to two areas: `football-on-grass` (PE, core), `fishing-hooks-bait` (money, technology: scams and phishing), `chalk-tally-marks` (technology, core), `compound-interest-chart`, `dubai-spice-souk-sacks` and `green-aubergines-market` (money, core).

### Core photos by subject (86 photos: 84 new and 2 re-linked; a photo linked to items in two subjects counts for both)

| Subject | Photos |
|---|---|
| geography | 25 |
| history | 23 |
| mathematics | 19 |
| science | 19 |
| writing | 12 |
| reading | 9 |

These photos cover **126 curriculum items**. By band (a photo counts for every band of its linked items): 3-5: 26, 6-8: 28, 9-11: 33, 12-14: 18, 15-17: 18.

India and UAE items with local photos. India: Taj Mahal, Dholavira reservoir, Harappan unicorn seal, Mohenjo-daro, the Lion Capital at Sarnath, the Indian flag, a peacock, the Salt March in 1930, the Constitution's Preamble page, Kalpana Chawla's NASA portrait, the Himalaya from Kalpa, monsoon clouds over Goa, the Ganga at Varanasi, the Ganga delta from space, a cyclone over the Bay of Bengal, a Tropic of Cancer sign in Gujarat, terraced fields in the Eastern Ghats, a Mumbai taxi, a New Delhi train board, a palm-leaf manuscript and a Rajasthani falcon painting. UAE: an Al Ain falaj, a dhow in Dubai, the Hili Grand Tomb, a Sadu majlis, the UAE flag, a pearl oyster, a camel, a saker falcon, Rub' al Khali dunes, the desert edge of the Hajar mountains, Abu Dhabi mangroves, a desalination plant, the Dubai coast from space, the OCHA UAE map and a map of the seven emirates.

### New photos by style

| Style | Count | Where |
|---|---|---|
| photo | 100 | all bands |
| chart | 4 | Keeling curve CO2 (15-17), Indian Ocean warming stripes (15-17), scatter graph (15-17), compound interest (12-17) |
| map | 3 | UAE location map (UN OCHA), seven emirates, continents and oceans |
| illustration | 3 | UAE flag drawing, green karate belt drawing, Rajasthani falcon painting (museum CC0) |
| diagram | 2 | Pythagoras squares (12-14), longitude lines on a globe (12-14) |

For 3-5 and 6-8 items I chose single clear objects: frog, shape sorter, fruit plate, socks, clock, chapatis, dice, ice cubes, bean seedling, nest with eggs, weaver bird, snail, birds on a wire, ladybird, sugar cubes, spinning top and camel. For 12-14 and 15-17 I added real places, sources, charts, maps and diagrams.

### Sources and licences (new files)

- Wikimedia Commons: 102 photos. I searched through the Special:MediaSearch HTML page, because the API returned 429. I read the licence and author from each file page: the `licensetpl_short` and `licensetpl_link` spans and the Author field. I downloaded through the thumb.wikimedia.org 1280 px or 960 px bucket, falling back to upload.wikimedia.org.
- NASA (images-api.nasa.gov): 10 photos. These are public domain, credited NASA or the photographer named in the record.
- Licences: CC BY-SA 4.0: 36, public domain: 23, CC BY-SA 3.0: 14, CC0 1.0: 11, CC BY 2.0: 10, CC BY 4.0: 8, CC BY-SA 2.0: 5, CC BY 3.0: 3, CC BY-SA 2.5: 2. No NC or ND, and nothing that is GFDL only.
- Every file is at most 800 px wide, WebP and at most 60 KB, with a thumbnail of 320 px or less and at most 16 KB. Pillow re-encoding strips the metadata. `credit.changes` records any crop, the resize and the WebP conversion.
- Openverse (api.openverse.org), the Wikimedia APIs (`api.php`, `api.wikimedia.org`) and www.loc.gov returned HTTP 429 all session, even with backoff of 30 to 120 s, so I used none of them. Commons HTML pages and NASA worked.

## Rejected, and why

- **Licence:** two mango pictures ("Mango cut hedgehog-style", "Mango and cross sections") are GFDL 1.2 only, so I used a CC BY-SA mango instead.
- **People and faces:** a busy hall full of identifiable travellers under the New Delhi train board (I kept the board and cropped the people out). Falconry, camel and pearl photos with close-up faces. Several podcast photos of identifiable people (I kept an empty studio). A wire-tailed swallow feeding its chick, a bit close to a medical or feeding scene for 3-5. Bird nests with naked or hatching chicks.
- **Brands as subject:** UAE Team Emirates cycling photos that came up for the seven emirates map. A branded car-wax tin. Wrapped sugar cubes with a logo.
- **Frightening or unsuitable:** volcano eruptions with lava (I kept a quiet crater). A 1942 Japanese wartime map. An Our World in Data earthquake and tsunami deaths map. Historic maps of disputed borders.
- **Weak or unclear:** the Sieve of Eratosthenes images are animated GIF or SVG that do not work as a still. Martian topographic maps that came up for "map scale". Blurry germinating-bean photos. A first karate belt photo kept returning 429, so I used a clean drawing instead.
- **Health:** no photos on health lessons. The validator found no `healthModule` links. I also avoided the body-themed science items (body map, bones and teeth, pulse, digestion, balance).

## Files with notes for the lead

- `outdoor-fitness-bars` was never added: it would not compress under 60 KB.
- `kalpana-chawla-portrait` and `astronaut-weights-space-station` show adult astronauts in official NASA photos. `salt-march-1930` shows Gandhi and marchers in a 1930 public domain photo.
- The authors of these public domain files were not machine-readable, so I wrote them by hand: `first-computer-bug-1947` (U.S. Naval Surface Warfare Center, Dahlgren), `us-one-dollar-bill` (U.S. Bureau of Engraving and Printing), `eniac-computer-1940s` (U.S. Army, photographer unknown), `salt-march-1930` (unknown 1930 photographer, PD-1996 on Commons).
