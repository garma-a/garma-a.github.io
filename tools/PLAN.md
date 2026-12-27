# Graphics plan: from toy blocks to a finished world

The site is one 3D road through a portfolio. It works, it is fast, and it reads well. It looks like a
prototype: grey glass boxes, pill people, an empty floor. This plan turns it into a small, complete,
hand-made world that looks like the opening of a big studio game.

Three of us work at the same time. Everybody only edits the files they own (section 3).

---

## 1. What it has to look like

**Stylised, not photographic.** Think of the diorama levels of a first-party console game: clean big
shapes, soft bevels on every edge, rich materials, and a second and third layer of small things that
tell a story. Nobody should be able to point at an object and say "that is a box".

Every object needs three sizes of detail, or it is not finished:

| Size | What it is | Example: a kiosk |
| --- | --- | --- |
| Big | The outline. Recognisable as a black cut-out. | Roof that leans forward, awning, counter |
| Medium | Parts that explain how it is built. | Window frame, shutters, shelf brackets, sign board, crates |
| Small | Proof that somebody uses it. | Bottles, price tags, a cloth, a dent, a cable, a cat asleep on the roof |

**The place is Egypt.** The person whose site this is lives there. It is what makes this world his and
not a stock city: water tanks and satellite dishes on flat roofs, balconies with laundry and shutters,
date palms and ficus trees, an ahwa with rattan chairs and brass trays, a koshary cart, a white
microbus, a tuk-tuk, a felucca on the Nile, sandstone in Aswan. Warm and proud. No pyramids, camels or
tourist jokes. Arabic only where it is correct and simple: قهوة (coffee), كشري (koshary), صيدلية
(pharmacy), مكتبة (bookshop), أهلا (welcome). Draw it with `kit.sheet`, never with geometry.

**Calm behind, sharp in front.** The visitor came to read. Screens, logos, signs with text and the people
of a scene are the actors. Everything else is the stage: less contrast, less saturation, no text that
competes, nothing bright behind a screen. If you squint at a screenshot, the screens must still win.

**One palette per place.** Take colours from the table in section 6 and mix them with `mix(a, b, part)`
from `palettes.js`. A district has two wall tones, one roof tone, one wood or metal tone and one accent
that covers less than 5 % of the picture. No pure white (`#f1ece2` is white here, or it glows), no pure
black (`#161a24` is black here), no fully saturated colour on anything large.

### How to recognise lazy work (all of these are rejected in review)

- The same prop repeated at an even distance. Vary the gap, the turn, the size (0.9 to 1.12) and the colour, and leave empty spots.
- Perfect symmetry left and right of the road.
- Floating things. Everything touches the ground, a wall or a table, and has a foot, a bracket or a cable that explains why.
- Things that go through each other.
- Plain cylinders and boxes with no bevel, no rim, no base.
- Glow used as decoration. Light comes from lamps, windows, screens and signs, and from nothing else.
- Random geometric ornaments: floating rings, orbs, particles without a reason, neon outlines.
- Everything clean and new. A little wear, a leaning bicycle, a missing slab.
- Large empty floor without any change in material.

---

## 2. How the code works

- three.js 0.184, plain JavaScript, no model files for hard things. Tabs, double quotes, short comments in plain English that say why. Names in the code are plain words. Read `worlds/park.js` and `sets/parts/scenes.js` for the tone and keep it.
- A prop is cast once: `const kiosk = mold(() => [part, part, ...])`. A part is
  `[geometry, colour, at, turn, scale, glow, finish]`. All parts of a prop melt into one geometry, so 60 parts cost one draw call.
  - `at` `[x, y, z]`, `turn` `[rx, ry, rz]`, `scale` a number or `[x, y, z]`.
  - `glow` above 0 makes the part a light, that many times brighter than its colour. Lamps 1.5 to 2.2, lit windows 0.8 to 1.2. Leave it `0` for everything else.
  - `finish` is NEW: the material, one of
    `plastic` (default) `cloth` `denim` `leather` `skin` `hair` `wood` `metal` `enamel` (painted metal) `stone` `plaster` `bricks` `asphalt` `leaf` `bark` `grass` `fur` `rubber` `glass` `window` `gold` `paper` `water`.
    The shader in `worlds/paint.js` gives each one its roughness, its grain and its small bumps, and darkens corners where parts touch. Read the table at its top. Always set a finish.
  - `window` is special: a flat pane with this finish becomes a wall of windows, 0.62 wide and 0.86 high each, some of them lit, with a room behind. Use it for far buildings instead of building every window. Near the road, build real frames.
- Shapes: `ball dome post cone ring pill brick lathe cut puff plateShape crossShape` in `worlds/mold.js`. `brick(w, h, d, r)` has round edges, always give a sensible `r` (0.02 to 0.08). `cut(shape, depth, bevel)` for anything with an outline. `lathe(points)` for anything turned: bottles, columns, lamps, cups. Use fewer segments for small things: a ball under 0.06 needs `(r, 8, 6)`, a post under 0.05 needs 6 to 8 sides.
- Placing: `shop.put(parent, cast, x, y, z, turn, size)` for one that moves, `shop.plant(parent, cast, spots)` for many. A spot is `{ x, y, z, rx, ry, rz, s, color }`. `color` multiplies the whole prop, so cast tintable props in near white.
- NEW `shop.strew(group, [[cast, spots], [cast, spots], ...])` for everything that never moves. It draws all of them together. Use it for all street furniture, plants and houses.
- `kit.seeded(n)` gives the same "random" number for the same `n`. Never use `Math.random()`.
- `kit.phone` is true on upright screens, `kit.rich` is true on devices that can take the full detail. Everything small (size "small" in the table) only when `kit.rich`.
- `kit.sheet(w, h, (pen, done) => ...)` paints a texture for signs. Powers of two are not needed. Keep them at 512 or less.
- Units: a person is 1.95 high. A ground floor is 3.2, every other floor 2.7. A door is 2.15. A table is 0.8, a seat 0.48.
- The road runs toward negative z. The camera rides 1.75 to 2.1 above it, looks along it, and sees about 48 units far through the fog. It mostly sees the front (+z) and the inner side of things.
- A builder gets a group and returns a function `(clock, dt)` that runs in every frame, or nothing. NEW: a builder may be a generator (`*scatter(...)`). Then `yield` after every new `mold` it uses, so that a weak phone never stops for longer than a few milliseconds.

### Limits (hard)

| | Laptop | Phone |
| --- | --- | --- |
| Triangles that one part of the road (22 units, both sides) draws | 90,000 | 28,000 |
| Different geometry in one district | 45,000 corners | half of it, leave out the small things |
| Meshes for one part of the road | 14 | 9 |
| Things that move in one part of the road | 12 | 6 |
| Work in every frame for one part of the road | 0.25 ms | 0.25 ms |
| New code, compressed, for all districts together | 30 KB | same |

Nothing solid closer to the middle than `clear`. Flat things up to 0.06 high may go to 1.45. Keep the space above the road free up to a height of 5.5, except for the light cables described below.

---

## 3. Who owns which files

| | Owner | Files |
| --- | --- | --- |
| Foundation | Claude | `worlds/mold.js` `worlds/paint.js` `skyline.js` `sets/*` `palettes.js` `air.js` `screen.js` `machine.js` `road.js` `worlds/ground.js` `sets/parts/people.js` `worlds/animals.js` `tools/*` except `tools/shows/` |
| Part B, the city | Grok 1 | NEW `worlds/city/*.js` |
| Part C, the worlds of the projects | Grok 2 | `worlds/park.js` `worlds/clinic.js` `worlds/arcade.js` `worlds/memory.js`, NEW `worlds/things/*.js` |
| Part A, people and animals | Grok 1 or 2, after the foundation is there | NEW `tools/sculpt/models/*.js` |

Need something in a file you do not own? Write it at the end of your answer, do not edit it.
Do not commit, do not push, do not run `git checkout`, `git stash` or `git reset`. No new packages in `package.json`.

---

## 4. Part B: the city (`worlds/city/`)

Today `skyline.js` puts grey blocks in glass on both sides wherever a stop has no world of its own. It will be replaced by

```js
// worlds/city/index.js
/** Fills both sides of the road from `from` back to `to`. `at(z)` is the middle of the road: { x, y, turn }. The answer is only valid until the next call. */
export function* district(kit, group, at, { id, from, to, clear }) { ... return (clock, dt) => {} }
```

`id` is one of `home about experience stack projects more education contact`. It is called several times per stop, for 22 units each time, and once with a shorter rest. Neighbouring parts must fit together: use `z` itself, not the number of the part, for `seeded`. Build in this order so that a street has depth:

1. **Pavement** from 1.5 to `clear + 1.2`. Kerb stones (0.9 long, 0.22 wide, small gaps, every 7th one lighter), slabs in two sizes with thin joints, a drain cover every 9 units, a tactile strip of yellow-grey knobs before each stop, tree pits with an iron grille. As ONE strip geometry per part, 0.03 to 0.06 high, following the road like `strip` in `road.js`. Three slab tones, picked with `seeded`, and about 1 slab in 40 cracked or missing with sand and a small plant in it.
2. **Street furniture** between 1.9 and `clear`, only on stretches without a set (the caller leaves these out for you by passing a larger `clear` where a set stands): benches, planters, bins, bollards, a post box, bicycles in a rack, a newspaper stand, café tables.
3. **Front row of houses** from `clear + 1.2`, 3 to 5 units wide, 2 to 4 floors, with a real ground floor (door, shop window, steps, awning, name sign). Gaps between them: a narrow lane with a bin, a cat, pipes, an air conditioner, a string of laundry.
4. **Second row** 4 to 6 units behind, 4 to 9 floors, `window` finish, simple shapes, visible above and between.
5. **Roofs**, always seen from below and from afar: parapet, water tank on legs, satellite dishes that all look the same way, an aerial, a pigeon loft, a roof hut, a laundry line, one plant.
6. **Life**: 2 to 4 moving things per part, see below.

### 4.1 The building set (`worlds/city/houses.js`)

A function `house({ wide, deep, floors, style, tones, seed })` that returns parts, plus 9 casts made with it. Corner of the origin: middle of the front wall, on the ground, front toward +z. Never one box with windows on it. Each house has:

- Plinth 0.35 high that stands out by 0.05, in stone.
- Walls in `plaster` or `bricks`, corners emphasised with a pilaster or a change of tone.
- A string course (thin ledge) above the ground floor and a cornice with brackets below the roof.
- Windows as sets of parts: recess 0.08 deep, frame, one mullion, sill, and for one third of them wooden shutters, half open, at slightly different angles. Glass `window` or `glass`, one third lit warm.
- Balconies on 40 % of the axes: slab with a round front edge, iron railing (thin posts and a hand rail, 9 to 13 posts), a plant, a folded chair, laundry (4 pieces of `cloth`, slightly turned) or an air conditioner with its pipe.
- Ground floor variants: café with awning in stripes (5 to 7 sloping stripes, a scalloped front edge), pharmacy with a green cross, bookshop with books in the window, garage with a half open roller door, entrance with three steps and a lamp over the door, workshop.
- The two visible sides (front and the side toward the visitor) get windows. The back gets nothing.

Styles: `cairo` (1920s downtown: tall windows, round corners, ornaments over the door), `brick` (raw red brick upper floor, unfinished pillars with steel bars on the roof), `modern` (white plaster, large windows, wooden slats), `workshop` (corrugated iron, large doors), `nubian` (Aswan: low, domes, blue and ochre, patterns around the door).

### 4.2 Street things (`worlds/city/street.js`)

Each about 25 to 70 parts, 300 to 1,400 triangles:

street lamp (cast iron, base with rings, curved arm, glass lantern, small flag bracket) · traffic light · bench (cast iron sides, 6 slats, one slat a different tone) · planter with bougainvillea · date palm (trunk with 14 rings of leaf stubs, 11 fronds, every frond bent in 3 parts with leaflets as one flat `cut` shape, two bunches of dates) · ficus tree (forked trunk, 7 leaf clouds of different size with 3 tones, light from the top left) · bin with a lid · bollard · bicycle (real frame triangle, spokes as 6 thin posts, basket, lock) · scooter with a delivery box · white microbus (rounded, roof rack with a tied bag, open sliding door, blue stripe, number plate, wipers, mirrors) · tuk-tuk · parked small car, two colours · koshary cart (glass case, pots, wheel with spokes, striped roof, stool) · newspaper stand · crate stacks with oranges, bottles, bread on a board carried on a bicycle · ahwa set (round brass table, two rattan chairs, tea glasses, shisha is NOT included) · manhole with steam · electric pole with crooked cables · cable of light bulbs across the road, 5.6 high, slack in the middle · awning · folding sign on the pavement · fire hydrant · post box · cat (sitting, sleeping: a simple own cast, 200 triangles).

### 4.3 The districts (`worlds/city/index.js`, one small function for each)

- **home**, night in Cairo, the start of a journey. Downtown houses, most windows dark, a few warm. Wet asphalt feeling, street lamps in pairs, a microbus with its lights on waiting at the side, the bulb cable, a cat on a wall, an ahwa that is still open on the right. On the horizon the river with a bridge (row of arches and lamps) and a slim lattice tower with a lit crown. This is the first picture of the site and gets the most care.
- **about**, a checkpoint at the edge of the city. Barriers, a guard hut with a lamp, a kettle and a chair, flags, floodlights on masts, neat hedges, a noticeboard, fence with gates.
- **experience**, a street of offices at sunset. `modern` and `cairo` houses, glass fronts with people-sized desks, plants and screens behind them, name plates, a café with tables outside, delivery scooter, bicycles, a food cart, ficus trees, long warm light. A heart hospital front with a red cross belongs near the end of it.
- **stack**, a harbour workshop at blue hour. Two gantry cranes with a slowly moving hook, containers in stacks with real ribs, lashings and numbers, pallets, coils of cable, tool walls, drums, a forklift, a conveyor belt with parcels, rails in the ground, a lighthouse far away. It says: this is where things are built.
- **projects**, a cinema avenue. Marquees with bulbs, posters in frames without text, ticket booth, red ropes, palm trees with light strings, a tram stop.
- **more**, the open source garden at night. Raised beds laid out like a year of a contribution graph: 7 rows, squares of plants in five greens, short and tall. Greenhouse with glowing panes, string lights, tool shed, watering can, compost box, benches, branching paths with small signs.
- **education**, Aswan at dusk. The Nile behind a low wall, 2 feluccas with white triangular sails that move slowly, sandstone columns and steps, `nubian` houses, palms, granite boulders, rows of folding chairs with programmes on them, bunting with small flags.
- **contact**, the roof terrace above the city at night. Parapet, roofs below and behind with tanks and dishes, plants in tins, a rug, string lights, a pigeon loft, the same tower as in `home`, now close. The circle closes.

### 4.4 Life (`worlds/city/life.js`)

`birds` (6 pigeons that circle, wings as 2 flat triangles in one InstancedMesh), `cars` (one vehicle that drives along a side street behind the front row, lights on), `walkers` (use `kit.walkers` if it exists, otherwise leave it out), `laundry` (sways), `steam`, `flags`, `boats`. Everything from the clock only, no state.

---

## 5. Part C: the worlds of the projects

Same signature as today: `scatter(kit, group, { from, to, clear, dense, plain })`, and `heroes`, `guide` for the project pages. `plain: true` is the main road. Keep every export that exists, the rest of the site uses them. The order of work is again ground, front, middle, back, far, life. Shared props go to `worlds/things/*.js` (one file per theme).

### 5.1 Pupzy, `park.js`: a city park in the late afternoon

- Ground: gravel path beside the road with a low iron border, lawn with mown stripes, daisies and dandelions in groups of 5 to 9, fallen leaves under the trees, stepping stones, a sand pit.
- Trees rebuilt: 3 kinds. Ficus with visible forks and 9 to 12 leaf clouds in 4 tones (dark below, light on the upper left), palm (from Part B's idea, own simple version), cypress as 14 overlapping needle rings. Roots that run into the ground, a bird house on one, a rope swing on another.
- Bushes with leaves (many small bent leaf shapes around a core), not balls with dots. Flower beds with tulips and lavender behind a stone border.
- Park things: bench with a jacket on it, drinking fountain with a dog bowl, waste bags dispenser, sign with a paw, wooden fence with a gate, kite in a tree, picnic with a basket, pond with reeds, 3 ducks and lily pads, agility course (hoop, tunnel, seesaw, slalom poles), small vet kiosk with an open window, shelves, scales and a green cross.
- The van rebuilt as a real animal ambulance (`van`, keep the size: 3.3 long, 1.9 high, front toward +x): cab with windscreen, wipers, mirrors, door seams and handles, wheel arches with hub caps and tyre profile, bumper, grille, number plate, roof light bar, roof box, side door half open with a stretcher and a carrying crate inside, a paw and cross on the side, mud above the wheels.
- `house` (dog house): planks, shingles, a name plate, a water bowl, a chewed ball.
- Far: hills with trees, the first houses of the city, a water tower.

### 5.2 Lab quality control, `clinic.js`: the campus of a teaching hospital in the morning

Outside in front, so it feels like a place and not a void: a long hospital building in the back with columns, balconies and an emergency entrance, a glass laboratory wing beside the road through which benches, fume hoods and analysers can be seen, covered walkways, palm trees in planters, a helicopter pad sign, ambulance bay with painted lines, benches, wayfinding signs with pictograms only.
Props rebuilt with real parts: `cabinet` (glass doors with handles, bottles with labels, boxes, a lock), `drip` (5 wheels, clamp, bag with a scale, drip chamber, roller clamp), `bed` (rails, wheels with brakes, mattress with seams, folded blanket, chart at the foot), `microscope` (revolver with 3 lenses, eyepieces, stage clips, focus wheels with grip, lamp), wheelchair, trolley with drawers, centrifuge with its lid open and tubes inside, rack with 24 tubes in 4 cap colours, incubator, fridge with a thermometer, water cooler, hand sanitiser, wall clock, plant.
Ground: large pale stone slabs with a thin brass line, not neon tiles. Coloured guiding lines lead to the entrance.

### 5.3 Sahsah, `arcade.js`: game night on a square

A square with an ahwa and a stage, blue hour, string lights. Round brass tables with tea glasses and dominoes, rattan chairs (some pulled away), a game show stage with steps, two podiums with a buzzer, a curtain and spotlights on a truss, a wheel with coloured fields, giant board game pieces as street art (pawns, dice with drilled dots, wooden finish), a scoreboard with flip digits, a popcorn cart, bunting, houses with lit windows and people-high murals around the square. The question blocks may stay as crates with a carved question mark, stacked, not floating. Ground: patterned cement tiles as in old Egyptian houses (8 x 8 units repeat, 4 muted colours).

### 5.4 RedisGo, `memory.js`: a data hall at night

A real server hall, warm red light. Racks with frames, perforated doors (half open on some), 12 units each with different fronts (disks with handles, blank panels, patch panels with cables in 4 colours that hang in soft curves), blinking lights in an irregular rhythm, labels, cable trays below the ceiling with bundles, raised floor with perforated tiles and one open tile with cables and a suction lifter beside it, cooling units with turning fans, pipes with valves and gauges, a crash cart with a keyboard, a ladder, spare drives on a trolley, fire extinguisher, floor markings, ceiling beams with lamps up to 5.8 high but only outside of `clear`.

---

## 6. Colours

Walls, second wall, roof, wood or metal, accent. Darker than you think: the lights do the rest.

| Place | Wall | Wall 2 | Roof | Wood / metal | Accent |
| --- | --- | --- | --- | --- | --- |
| home, about, contact | `#4a5590` | `#6a6fa8` | `#2a3160` | `#7a5a4c` | `#ffb870` lamps |
| experience | `#c98f86` | `#8f6484` | `#5a3a5e` | `#8a5a44` | `#ffc46b` |
| stack | `#4d74a4` | `#345079` | `#22375a` | `#c9774a` | `#ff6a5c` |
| projects | `#3f7f8e` | `#2c5c6c` | `#173a47` | `#a8744e` | `#ff86b8` |
| more | `#4a6276` | `#33485a` | `#1f2d3a` | `#8a6a4a` | `#3fca5c` |
| education | `#c9a07e` | `#9d7f96` | `#6a5478` | `#9a6a44` | `#ffd98c` |
| quality | `#dfe6e6` | `#8fb9c6` | `#3c7488` | `#b08a62` | `#ff7d8e` |
| pupzy | `#e8d3b0` | `#d98f6a` | `#a85a42` | `#8a5f42` | `#6fe0c0` |
| sahsah | `#5470c4` | `#3a4f9e` | `#1f2c6e` | `#b0713e` | `#ffd23c` |
| redis | `#6a4a63` | `#4a3048` | `#2c1c30` | `#a89a9c` | `#ff6a50` |

Leaves: `#3f7f4c` `#5a9a56` `#86b868` `#2c5f42`. Bark `#6a4e3c`. Skin and hair are in Part A.

---

## 7. How to work and how to check

Already there: soft shade under everything that stands on the ground (automatic), shadows from the sun, a sky with moon, clouds and a far city or hills, and worn slabs as the base floor. Do not build those again.

The workbench shows one thing at a time, without the site:

```
npx vite --config tools/vite.config.js          # once, stays open on port 4180
node tools/shoot.cjs /tmp/a.jpg 1600x900 "show=street&palette=garma&turn=0.6&high=2&far=9&at=1.2" "show=street&turn=-0.7"
```

Write a small show in `tools/shows/` for everything you build (see `people.js` there). It also prints triangles and draw calls. For the road itself, look from the height of the visitor: `high=1.9`, along z.

For every prop and every district:

1. Build it. 2. Photograph it from three sides, and once from the height of the visitor. 3. **Open the pictures and look at them.** 4. Write down five things that look cheap. 5. Fix them. 6. Do this at least three times. Only then go on.

Your eyes are the judge, not the triangle count. Compare with screenshots you know from big stylised games and ask what they have that your picture does not.

At the end, check with `phone` (`400x800`), check the limits of section 2, and report: files, triangles per part, what you left out, and what you need from others.
